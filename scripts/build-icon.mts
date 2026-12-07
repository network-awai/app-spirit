import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const iconsDir = resolve(repoRoot, "src-tauri", "icons");
const svgPath = resolve(iconsDir, "icon.svg");
const pngPath = resolve(iconsDir, "icon.png");
const tmpPngPath = resolve(iconsDir, ".icon-tmp.png");

const RSVG_CONVERT = "/opt/homebrew/bin/rsvg-convert";
const MAGICK = "/opt/homebrew/bin/magick";

function sha256File(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function validateRgba512Png(filePath: string): {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  bytes: number;
} {
  const buf = readFileSync(filePath);
  const expectedSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 33 || !buf.subarray(0, 8).equals(expectedSig)) {
    throw new Error(`Invalid PNG signature: ${filePath}`);
  }
  const ihdrTag = buf.subarray(12, 16).toString("ascii");
  if (ihdrTag !== "IHDR") {
    throw new Error(`Expected IHDR chunk, got ${ihdrTag}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const bitDepth = buf.readUInt8(24);
  const colorType = buf.readUInt8(25);
  if (width !== 512 || height !== 512 || bitDepth !== 8 || colorType !== 6) {
    throw new Error(
      `Expected 512x512 8-bit RGBA (colorType=6), got ${width}x${height} bitDepth=${bitDepth} colorType=${colorType}`,
    );
  }
  return { width, height, bitDepth, colorType, bytes: buf.length };
}

function main(): void {
  if (!existsSync(svgPath)) {
    throw new Error(`Missing source SVG: ${svgPath}`);
  }
  mkdirSync(iconsDir, { recursive: true });
  try {
    execFileSync(RSVG_CONVERT, ["-w", "512", "-h", "512", "-f", "png", "-o", tmpPngPath, svgPath], {
      stdio: "inherit",
    });
    execFileSync(
      MAGICK,
      [tmpPngPath, "-strip", "-define", "png:color-type=6", "-depth", "8", `PNG32:${pngPath}`],
      { stdio: "inherit" },
    );
  } finally {
    rmSync(tmpPngPath, { force: true });
  }

  const meta = validateRgba512Png(pngPath);
  const svgSha = sha256File(svgPath);
  const pngSha = sha256File(pngPath);

  console.log(
    JSON.stringify(
      {
        svg: { path: "src-tauri/icons/icon.svg", sha256: svgSha },
        png: { path: "src-tauri/icons/icon.png", sha256: pngSha, ...meta },
      },
      null,
      2,
    ),
  );
}

main();
