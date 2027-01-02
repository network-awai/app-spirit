import { fireEvent, render, screen } from "@testing-library/react";
import { ArcLayer, LineLayer, PolygonLayer, ScatterplotLayer, TextLayer } from "@deck.gl/layers";
import { describe, expect, it, vi } from "vitest";
import { createInitialSpiritSeed } from "../../ontology/seed";
import { computeSpiritManifold, type SpiritNodeInput } from "../lib/spirit-physics-engine";
import {
  FIELD_PLANE_Z,
  WORLD_SCALE_PERSONAL,
  buildFieldForceDeckSpec,
  buildPersonalInteriorDeckSpec,
  instantiateDeckLayers,
  type ScatterDatum,
  type WaveTopology,
} from "../lib/spirit-deck-layers";
import { SpiritDeckFieldView } from "../components/SpiritDeckFieldView";

function loadSeedData() {
  return createInitialSpiritSeed();
}

describe("spirit-deck-layers pure builders (JUN-1904)", () => {
  it("buildPersonalInteriorDeckSpec matches real computeSpiritManifold coordinates and keeps N-1 envelope plaintextBytes=0", () => {
    const seed = loadSeedData();
    const spec = buildPersonalInteriorDeckSpec({
      nodes: seed.SpiritNode,
      dimensions: seed.WellbecomingDimension,
      assessments: seed.WellbecomingWindowAssessment,
      params: { sigmaUi: 1.0, spectralInit: true, globalField: "shell" },
    });

    // Cross-check coordinates directly against production computeSpiritManifold
    const nodeInputs: SpiritNodeInput[] = seed.SpiritNode.map((row) => ({
      nodeId: String(row.nodeId),
      label: String(row.label),
      nodeKind: String(row.nodeKind),
      placeId: String(row.placeId),
      emotionVector: JSON.parse(String(row.emotionVectorJson)) as Record<string, number>,
      reactionTimeMs: Number(row.reactionTimeMs || 0) || undefined,
      fixedAnchor: Boolean(row.fixedAnchor),
    }));
    const manifold = computeSpiritManifold(nodeInputs, {
      sigmaUi: 1.0,
      shellRadius: 2.4,
      iterations: 24,
    });

    const anchorLayer = spec.layers.find((l) => l.id === "personal-anchors-scatter");
    const wordLayer = spec.layers.find((l) => l.id === "personal-nodes-scatter");
    expect(anchorLayer?.type).toBe("ScatterplotLayer");
    expect(wordLayer?.type).toBe("ScatterplotLayer");
    const allPoints = [
      ...((anchorLayer?.data ?? []) as ScatterDatum[]),
      ...((wordLayer?.data ?? []) as ScatterDatum[]),
    ];
    expect(allPoints).toHaveLength(manifold.nodes.length);

    for (const mNode of manifold.nodes) {
      const pt = allPoints.find((p) => p.id === mNode.nodeId);
      expect(pt).toBeDefined();
      expect(pt!.position[0]).toBeCloseTo(mNode.posX * WORLD_SCALE_PERSONAL, 2);
      expect(pt!.position[1]).toBeCloseTo(mNode.posY * WORLD_SCALE_PERSONAL, 2);
      expect(pt!.position[2]).toBeCloseTo(mNode.posZ * WORLD_SCALE_PERSONAL, 2);
    }

    // N-1 sealed envelope metadata carries zero raw response words
    expect(spec.n1EnvelopeStatus).toMatchObject({
      schemaVersion: "n1-envelope-v1",
      cipherSuite: "AES-256-GCM",
      plaintextBytes: 0,
      sealedOnDevice: true,
    });
    const envJson = JSON.stringify(spec.n1EnvelopeStatus);
    expect(envJson).not.toContain("連想語");
    expect(envJson).not.toContain("夜更け");

    // G2/G8/G10 boundaries
    expect(spec.externalNetworkCalls).toBe(0);
    expect(spec.basemapTilesUsed).toBe(0);
    expect(spec.summary.epistemicLabel).toContain("synthetic-preview");
    expect(spec.summary.epistemicLabel).toContain("provisional-model-assumption-uncalibrated");
    const summaryJson = JSON.stringify(spec.summary);
    expect(summaryJson).not.toMatch(/leaderboard|percentile|cohort ranking|全国順位|偏差値/i);
    expect(spec.dimensionsSummary).toHaveLength(seed.WellbecomingDimension.length);
  });

  it("changes edge count, stress, and tension ratio across sigma=0.5 / 1.0 / 2.5 and toggles globalField guide ring", () => {
    const seed = loadSeedData();
    const s05 = buildPersonalInteriorDeckSpec({
      nodes: seed.SpiritNode,
      dimensions: seed.WellbecomingDimension,
      assessments: seed.WellbecomingWindowAssessment,
      params: { sigmaUi: 0.5, spectralInit: true, globalField: "shell" },
    });
    const s10 = buildPersonalInteriorDeckSpec({
      nodes: seed.SpiritNode,
      dimensions: seed.WellbecomingDimension,
      assessments: seed.WellbecomingWindowAssessment,
      params: { sigmaUi: 1.0, spectralInit: true, globalField: "shell" },
    });
    const s25 = buildPersonalInteriorDeckSpec({
      nodes: seed.SpiritNode,
      dimensions: seed.WellbecomingDimension,
      assessments: seed.WellbecomingWindowAssessment,
      params: { sigmaUi: 2.5, spectralInit: true, globalField: "shell" },
    });
    expect(s10.summary.tensionRatio).toBeGreaterThan(s05.summary.tensionRatio);
    expect(s25.summary.edgeCount).toBeGreaterThan(s10.summary.edgeCount);
    expect(s25.summary.tensegrityStress).toBeGreaterThan(s10.summary.tensegrityStress);
    expect(s25.summary.sigmaEff).toBeGreaterThan(s10.summary.sigmaEff);
    expect(s10.summary.sigmaReferenceNote).toContain("σ=1.0 参照基準");
    expect(s25.summary.sigmaReferenceNote).toContain("σ=2.5");

    const sNone = buildPersonalInteriorDeckSpec({
      nodes: seed.SpiritNode,
      dimensions: seed.WellbecomingDimension,
      assessments: seed.WellbecomingWindowAssessment,
      params: { sigmaUi: 1.0, spectralInit: true, globalField: "none" },
    });
    const sTorus = buildPersonalInteriorDeckSpec({
      nodes: seed.SpiritNode,
      dimensions: seed.WellbecomingDimension,
      assessments: seed.WellbecomingWindowAssessment,
      params: { sigmaUi: 1.0, spectralInit: false, globalField: "shell+radial+torus" },
    });

    expect(sNone.layers.find((l) => l.id === "personal-shell-guide")).toBeUndefined();
    expect(sTorus.layers.find((l) => l.id === "personal-shell-guide")).toBeDefined();
    expect(sTorus.summary.spectralInit).toBe(false);
    expect(sTorus.summary.globalField).toBe("shell+radial+torus");
  });

  it("buildFieldForceDeckSpec handles all 4 topologies with 0 cross-layer arcs when disconnected", () => {
    const seed = loadSeedData();
    const topologies: WaveTopology[] = ["hub-mediated", "direct", "triangle", "disconnected"];
    const expectedMultiplier: Record<WaveTopology, number> = {
      "hub-mediated": 2,
      direct: 1,
      triangle: 3,
      disconnected: 0,
    };

    for (const topology of topologies) {
      const spec = buildFieldForceDeckSpec({
        places: seed.DomesticPlace,
        imprints: seed.PlaceMemoryImprint,
        resonances: seed.PlaceResonanceLinkRecord,
        revisitLogStatus: "logged",
        params: { coupling: 0.09, damping: 0.06, dt: 0.4, topology, steps: 48 },
      });
      const area = spec.summary.gridWidth * spec.summary.gridHeight;
      expect(spec.summary.crossLayerArcCount).toBe(expectedMultiplier[topology] * area);
      expect(spec.summary.stabilityStatus).toBe("stable");
      expect(spec.summary.spectralStable).toBe(true);
      expect(spec.summary.spectralParam).toBeLessThan(4.0);
      expect(spec.externalNetworkCalls).toBe(0);
      expect(spec.basemapTilesUsed).toBe(0);

      // Verify stacked planes at z = +100, 0, -100
      const planes = spec.layers.find((l) => l.id === "field-wave-planes");
      expect(planes?.type).toBe("PolygonLayer");
      if (planes?.type === "PolygonLayer") {
        const zs = planes.data.map((p) => p.polygon[0][2]);
        expect(zs).toEqual([...FIELD_PLANE_Z]);
      }

      const arcs = spec.layers.find((l) => l.id === "field-cross-layer-arcs");
      expect(arcs?.type).toBe("ArcLayer");
      expect(arcs?.data).toHaveLength(expectedMultiplier[topology] * area);
    }
  });

  it("detects Jury instability blowup when dt exceeds spectral bound and fails closed on unlogged revisits", () => {
    const seed = loadSeedData();

    // Large dt forces dt^2 * lambdaMax >= 4
    const unstable = buildFieldForceDeckSpec({
      places: seed.DomesticPlace,
      imprints: seed.PlaceMemoryImprint,
      resonances: seed.PlaceResonanceLinkRecord,
      revisitLogStatus: "logged",
      params: { coupling: 0.6, damping: 0.02, dt: 0.95, topology: "triangle", steps: 48 },
    });
    expect(unstable.summary.spectralParam).toBeGreaterThanOrEqual(4.0);
    expect(unstable.summary.spectralStable).toBe(false);
    expect(unstable.summary.stabilityStatus).toBe("unstable-blowup");

    // Unlogged revisit yields retention: null (fail-closed) for every place with imprints
    const unlogged = buildFieldForceDeckSpec({
      places: seed.DomesticPlace,
      imprints: seed.PlaceMemoryImprint,
      resonances: seed.PlaceResonanceLinkRecord,
      revisitLogStatus: "unlogged",
      params: { coupling: 0.09, damping: 0.06, dt: 0.4, topology: "hub-mediated" },
    });
    expect(unlogged.summary.unloggedPlaceCount).toBe(seed.DomesticPlace.length);
    for (const p of unlogged.placesPersistence) {
      expect(p.persistenceStatus).toBe("unidentifiable-unlogged-revisit");
      expect(p.retention).toBeNull();
      expect(p.warningJa).toContain("unlogged");
    }

    // Controlled-zero produces finite retention
    const cz = buildFieldForceDeckSpec({
      places: seed.DomesticPlace,
      imprints: seed.PlaceMemoryImprint,
      resonances: seed.PlaceResonanceLinkRecord,
      revisitLogStatus: "controlled-zero",
      params: { coupling: 0.09, damping: 0.06, dt: 0.4, topology: "hub-mediated" },
    });
    expect(cz.summary.unloggedPlaceCount).toBe(0);
    for (const p of cz.placesPersistence) {
      expect(p.persistenceStatus).toBe("computed");
      expect(typeof p.retention).toBe("number");
    }
  });

  it("instantiateDeckLayers constructs real @deck.gl/layers instances without throwing", () => {
    const seed = loadSeedData();
    const pSpec = buildPersonalInteriorDeckSpec({
      nodes: seed.SpiritNode,
      dimensions: seed.WellbecomingDimension,
      assessments: seed.WellbecomingWindowAssessment,
      params: { sigmaUi: 1.0, spectralInit: true, globalField: "shell" },
    });
    const pLayers = instantiateDeckLayers(pSpec);
    expect(pLayers.some((l) => l instanceof LineLayer)).toBe(true);
    expect(pLayers.some((l) => l instanceof ScatterplotLayer)).toBe(true);
    expect(pLayers.some((l) => l instanceof TextLayer)).toBe(true);

    const fSpec = buildFieldForceDeckSpec({
      places: seed.DomesticPlace,
      imprints: seed.PlaceMemoryImprint,
      resonances: seed.PlaceResonanceLinkRecord,
      revisitLogStatus: "logged",
      params: { coupling: 0.09, damping: 0.06, dt: 0.4, topology: "hub-mediated" },
    });
    const fLayers = instantiateDeckLayers(fSpec);
    expect(fLayers.some((l) => l instanceof PolygonLayer)).toBe(true);
    expect(fLayers.some((l) => l instanceof LineLayer)).toBe(true);
    expect(fLayers.some((l) => l instanceof ArcLayer)).toBe(true);
    expect(fLayers.some((l) => l instanceof ScatterplotLayer)).toBe(true);
    expect(fLayers.some((l) => l instanceof TextLayer)).toBe(true);
  });
});

describe("SpiritDeckFieldView component (jsdom SVG fallback & a11y)", () => {
  it("switches modes, updates sigma/topology/dt/revisitLogStatus, verifies SVG fallback and zero fetch calls", () => {
    const seed = loadSeedData();
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const onRevisitChange = vi.fn();

    render(
      <SpiritDeckFieldView
        nodes={seed.SpiritNode}
        dimensions={seed.WellbecomingDimension}
        assessments={seed.WellbecomingWindowAssessment}
        places={seed.DomesticPlace}
        imprints={seed.PlaceMemoryImprint}
        resonances={seed.PlaceResonanceLinkRecord}
        revisitLogStatus="logged"
        onRevisitLogStatusChange={onRevisitChange}
      />,
    );

    // SVG fallback banner shown cleanly in jsdom
    expect(screen.getByText(/WebGL 非対応環境のため等角 SVG フォールバック表示中/)).toBeInTheDocument();
    expect(screen.getByText(/n1-envelope-v1/)).toBeInTheDocument();
    expect(screen.getByText(/0 B plaintext/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /個人面 感情テンセグリティ等角投影/ })).toBeInTheDocument();

    // Update personal mode controls
    fireEvent.change(screen.getByLabelText(/RBF カーネル幅/), { target: { value: "2.5" } });
    expect(screen.getByText(/σ=2\.5/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/幾何正則化/), {
      target: { value: "shell+radial+torus" },
    });

    // Switch to Field / Force mode
    fireEvent.click(screen.getByRole("button", { name: /場の力（3層多層波 × 空間記憶 R\(t\)）/ }));
    expect(screen.getByRole("img", { name: /場の力 3層多層波等角投影/ })).toBeInTheDocument();

    const juryStatus = screen.getByRole("status", { name: "Jury 離散安定性判定" });
    expect(juryStatus).toHaveTextContent("安定");

    // Switch topology to disconnected -> arcs=0
    fireEvent.change(screen.getByLabelText("層間トポロジ"), { target: { value: "disconnected" } });
    expect(screen.getByText(/arcs=0/)).toBeInTheDocument();

    // Drive dt into unstable regime
    fireEvent.change(screen.getByLabelText(/時間刻み dt/), { target: { value: "0.95" } });
    expect(screen.getByRole("status", { name: "Jury 離散安定性判定" })).toHaveTextContent("発散警告");

    // Trigger revisit status change callback
    fireEvent.change(screen.getByLabelText(/再訪問ログ区分/), { target: { value: "unlogged" } });
    expect(onRevisitChange).toHaveBeenCalledWith("unlogged");

    // Zero external network fetches
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("renders fail-closed retention: null badges when revisitLogStatus is unlogged", () => {
    const seed = loadSeedData();
    render(
      <SpiritDeckFieldView
        nodes={seed.SpiritNode}
        dimensions={seed.WellbecomingDimension}
        assessments={seed.WellbecomingWindowAssessment}
        places={seed.DomesticPlace}
        imprints={seed.PlaceMemoryImprint}
        resonances={seed.PlaceResonanceLinkRecord}
        revisitLogStatus="unlogged"
        initialMode="field"
      />,
    );

    expect(screen.getAllByText(/遮断 \(retention: null\)/)).toHaveLength(seed.DomesticPlace.length);
    expect(screen.getByText(/fail-closed \(retention: null\)/)).toBeInTheDocument();
  });
});
