import { sha256Bytes } from "./semantic-ui-bridge";

const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export interface SealedWellbecomingEnvelope {
  schema: "awai.spirit.aead-envelope.v1";
  alg: "AES-256-GCM";
  aadB64: string;
  ivB64: string;
  ciphertextB64: string;
}

export interface SealedWellbecomingArtifact {
  assessmentId: string;
  aad: string;
  envelope: SealedWellbecomingEnvelope;
  envelopeBytes: Uint8Array;
  encryptedPayloadCid: string;
  attestationBytes: Uint8Array;
  attestationCid: string;
}

export interface SealWellbecomingParams {
  assessmentId: string;
  windowEndDay: number;
  confirmedDirection: string;
  rawDirection: string;
  usableDimensionsCount: number;
  worstDimensionKey: string;
  dimensions: Record<string, unknown>;
}

function toCleanArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function bytesToBase32Lower(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < bytes.length; i += 1) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const hasB1 = i + 1 < bytes.length;
    const hasB2 = i + 2 < bytes.length;
    const b1 = hasB1 ? bytes[i + 1] : 0;
    const b2 = hasB2 ? bytes[i + 2] : 0;
    const triple = (b0 << 16) | (b1 << 8) | b2;
    out += BASE64_ALPHABET[(triple >>> 18) & 63];
    out += BASE64_ALPHABET[(triple >>> 12) & 63];
    out += hasB1 ? BASE64_ALPHABET[(triple >>> 6) & 63] : "=";
    out += hasB2 ? BASE64_ALPHABET[triple & 63] : "=";
  }
  return out;
}

export function base64ToBytes(b64: string): Uint8Array {
  const cleaned = b64.replace(/=+$/, "");
  if (cleaned.length % 4 === 1) {
    throw new Error("INVALID_BASE64_LENGTH");
  }
  const outLen = Math.floor((cleaned.length * 3) / 4);
  const out = new Uint8Array(outLen);
  let buf = 0;
  let bits = 0;
  let idx = 0;
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const val = BASE64_ALPHABET.indexOf(ch);
    if (val < 0) {
      throw new Error(`INVALID_BASE64_CHAR: ${ch}`);
    }
    buf = (buf << 6) | val;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[idx] = (buf >>> bits) & 0xff;
      idx += 1;
    }
  }
  return out;
}

/**
 * Spec-compliant CIDv1 (`0x01` version, `0x55` raw multicodec, `0x12 0x20` sha2-256 multihash, base32lower `'b'` multibase).
 */
export function computeCidV1RawSha256(bytes: Uint8Array): string {
  const digest = sha256Bytes(bytes);
  const cidBytes = new Uint8Array(4 + digest.length);
  cidBytes[0] = 0x01;
  cidBytes[1] = 0x55;
  cidBytes[2] = 0x12;
  cidBytes[3] = 0x20;
  cidBytes.set(digest, 4);
  return `b${bytesToBase32Lower(cidBytes)}`;
}

export function isCidV1RawSha256(cid: unknown): cid is string {
  return typeof cid === "string" && /^bafkrei[a-z2-7]{52}$/.test(cid);
}

/**
 * Generates an on-device non-extractable AES-256-GCM key via WebCrypto.
 */
export async function generateDeviceAeadKey(): Promise<CryptoKey> {
  return globalThis.crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function sealWellbecomingEnvelope(
  key: CryptoKey,
  params: SealWellbecomingParams,
): Promise<SealedWellbecomingArtifact> {
  const encoder = new TextEncoder();
  const aad = `awai.spirit.wellbecoming.v1|${params.assessmentId}|${params.windowEndDay}|${params.confirmedDirection}`;
  const aadBytes = encoder.encode(aad);
  const plaintextBytes = encoder.encode(JSON.stringify(params));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));

  const cipherBuffer = await globalThis.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: toCleanArrayBuffer(iv),
      additionalData: toCleanArrayBuffer(aadBytes),
    },
    key,
    toCleanArrayBuffer(plaintextBytes),
  );

  const envelope: SealedWellbecomingEnvelope = {
    schema: "awai.spirit.aead-envelope.v1",
    alg: "AES-256-GCM",
    aadB64: bytesToBase64(aadBytes),
    ivB64: bytesToBase64(iv),
    ciphertextB64: bytesToBase64(new Uint8Array(cipherBuffer)),
  };
  const envelopeBytes = encoder.encode(JSON.stringify(envelope));
  const encryptedPayloadCid = computeCidV1RawSha256(envelopeBytes);

  const attestationBytes = encoder.encode(
    JSON.stringify({
      schema: "awai.spirit.attestation.v1",
      assessmentId: params.assessmentId,
      windowEndDay: params.windowEndDay,
      confirmedDirection: params.confirmedDirection,
      encryptedPayloadCid,
    }),
  );
  const attestationCid = computeCidV1RawSha256(attestationBytes);

  return {
    assessmentId: params.assessmentId,
    aad,
    envelope,
    envelopeBytes,
    encryptedPayloadCid,
    attestationBytes,
    attestationCid,
  };
}

export async function openWellbecomingEnvelope(
  key: CryptoKey,
  envelope: SealedWellbecomingEnvelope,
  expectedAad?: string,
): Promise<Record<string, unknown>> {
  const aadBytes = base64ToBytes(envelope.aadB64);
  if (expectedAad !== undefined) {
    const decodedAad = new TextDecoder().decode(aadBytes);
    if (decodedAad !== expectedAad) {
      throw new Error("AEAD_AAD_MISMATCH");
    }
  }
  const ivBytes = base64ToBytes(envelope.ivB64);
  const ciphertextBytes = base64ToBytes(envelope.ciphertextB64);

  const plainBuffer = await globalThis.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: toCleanArrayBuffer(ivBytes),
      additionalData: toCleanArrayBuffer(aadBytes),
    },
    key,
    toCleanArrayBuffer(ciphertextBytes),
  );

  return JSON.parse(new TextDecoder().decode(new Uint8Array(plainBuffer))) as Record<
    string,
    unknown
  >;
}
