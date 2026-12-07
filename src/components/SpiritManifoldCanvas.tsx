import { useState } from "react";
import type { SpiritEdge } from "../lib/spirit-physics-engine";

export interface ManifoldNodeView {
  nodeId: string;
  label: string;
  nodeKind: string;
  posX: number;
  posY: number;
  posZ: number;
  surprisalEnergy: number;
  fixedAnchor: boolean;
}

export interface SpiritManifoldCanvasProps {
  nodes: readonly ManifoldNodeView[];
  edges: readonly SpiritEdge[];
  eigenvalues: readonly number[];
  spectralGap: number;
  participationRatio: number;
  tensegrityStress: number;
  selfDeltaDistance: number;
  coherenceIndex: number;
}

function projectPoint(
  x: number,
  y: number,
  z: number,
  yawDeg: number,
  pitchDeg: number,
): { px: number; py: number; depth: number; scale: number } {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;

  const rx = x * Math.cos(yaw) - z * Math.sin(yaw);
  const rz1 = x * Math.sin(yaw) + z * Math.cos(yaw);
  const ry = y * Math.cos(pitch) - rz1 * Math.sin(pitch);
  const rz = y * Math.sin(pitch) + rz1 * Math.cos(pitch);

  const perspective = 6.5 / Math.max(2.2, 6.5 - rz);
  return {
    px: 260 + rx * 62 * perspective,
    py: 170 - ry * 62 * perspective,
    depth: rz,
    scale: perspective,
  };
}

export function SpiritManifoldCanvas({
  nodes,
  edges,
  eigenvalues,
  spectralGap,
  participationRatio,
  tensegrityStress,
  selfDeltaDistance,
  coherenceIndex,
}: SpiritManifoldCanvasProps) {
  const [yaw, setYaw] = useState(28);
  const [pitch, setPitch] = useState(18);

  const projected = new Map(
    nodes.map((node) => [
      node.nodeId,
      {
        node,
        ...projectPoint(node.posX, node.posY, node.posZ, yaw, pitch),
      },
    ]),
  );

  const sortedNodes = [...projected.values()].sort((a, b) => a.depth - b.depth);
  const maxEig = Math.max(1, ...eigenvalues);

  return (
    <div className="spirit-canvas-box">
      <div className="spirit-action-bar" style={{ justifyContent: "space-between", marginBottom: "0.6rem" }}>
        <div>
          <strong>Emotion-Kernel Tensegrity 3D 多様体 (探索モデル)</strong>
          <div className="spirit-subtitle">
            Spectral Gap: <span className="spirit-mono">{spectralGap.toFixed(4)}</span> · Effective Modes:{" "}
            <span className="spirit-mono">{participationRatio.toFixed(2)}</span> · Tensegrity Stress:{" "}
            <span className="spirit-mono">{tensegrityStress.toFixed(4)}</span> · Coherence:{" "}
            <span className="spirit-mono">{coherenceIndex.toFixed(3)}</span> · Self-Delta:{" "}
            <span className="spirit-mono">{selfDeltaDistance.toFixed(4)}</span>
          </div>
        </div>
        <div className="spirit-action-bar" role="group" aria-label="3D 多様体回転操作">
          <button
            type="button"
            className="spirit-btn"
            onClick={() => setYaw((v) => (v - 20 + 360) % 360)}
          >
            左回転
          </button>
          <button
            type="button"
            className="spirit-btn"
            onClick={() => setYaw((v) => (v + 20) % 360)}
          >
            右回転
          </button>
          <button
            type="button"
            className="spirit-btn"
            onClick={() => setPitch((v) => Math.max(-60, Math.min(60, v + 12)))}
          >
            傾き変更
          </button>
        </div>
      </div>

      <svg
        role="img"
        aria-label={`Spirit 3D テンセグリティ可視化 (${nodes.length} ノード, ${edges.length} エッジ)`}
        viewBox="0 0 520 340"
        width="100%"
        style={{ maxHeight: "340px", display: "block" }}
      >
        <circle
          cx={260}
          cy={170}
          r={148}
          fill="none"
          stroke="var(--itonami-border-default)"
          strokeDasharray="4 4"
        />

        {edges.map((edge, idx) => {
          const src = projected.get(edge.sourceId);
          const dst = projected.get(edge.targetId);
          if (!src || !dst) return null;
          const isTension = edge.mode === "tension";
          return (
            <line
              key={`${edge.sourceId}-${edge.targetId}-${idx}`}
              x1={src.px}
              y1={src.py}
              x2={dst.px}
              y2={dst.py}
              stroke={isTension ? "var(--itonami-intent-primary)" : "var(--itonami-intent-warn)"}
              strokeWidth={isTension ? Math.max(1.2, edge.weight * 3) : 1.1}
              strokeDasharray={isTension ? undefined : "5 4"}
              strokeOpacity={isTension ? 0.65 : 0.4}
            />
          );
        })}

        {sortedNodes.map(({ node, px, py, scale }) => {
          const radius = Math.max(5.5, (7 + node.surprisalEnergy * 7) * Math.min(1.25, scale));
          const fill = node.fixedAnchor
            ? "var(--itonami-intent-info)"
            : node.nodeKind === "place-anchor" || node.nodeKind === "memory-anchor"
              ? "var(--itonami-intent-success)"
              : "var(--itonami-intent-primary)";
          return (
            <g key={node.nodeId} data-testid={`spirit-node-${node.nodeId}`}>
              <circle
                cx={px}
                cy={py}
                r={radius}
                fill={fill}
                fillOpacity={0.88}
                stroke="var(--itonami-bg-paper)"
                strokeWidth={2}
              />
              {node.fixedAnchor && (
                <circle
                  cx={px}
                  cy={py}
                  r={radius + 4}
                  fill="none"
                  stroke="var(--itonami-intent-info)"
                  strokeWidth={1.2}
                />
              )}
              <text
                x={px + radius + 4}
                y={py + 4}
                fontSize="11"
                fill="var(--itonami-fg-primary)"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {eigenvalues.length > 0 && (
        <div style={{ marginTop: "0.5rem" }}>
          <div className="spirit-subtitle">
            Normalized Laplacian 固有値スペクトル (λ_0 .. λ_{eigenvalues.length - 1})
          </div>
          <svg
            role="img"
            aria-label="Graph Laplacian 固有値スペクトル"
            viewBox="0 0 420 72"
            width="100%"
            style={{ maxHeight: "72px", display: "block" }}
          >
            {eigenvalues.map((ev, idx) => {
              const barW = Math.max(10, Math.floor(380 / Math.max(1, eigenvalues.length)) - 6);
              const x = 16 + idx * (barW + 6);
              const h = Math.max(3, (ev / maxEig) * 46);
              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y={54 - h}
                    width={barW}
                    height={h}
                    rx={2}
                    fill={idx === 1 ? "var(--itonami-intent-info)" : "var(--itonami-intent-primary)"}
                  />
                  <text x={x} y={67} fontSize="9" fill="var(--itonami-fg-muted)">
                    λ{idx}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
