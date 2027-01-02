import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ItonamiOsdkRoot } from "../components/ItonamiOsdkRoot";
import { SpiritApp } from "../components/SpiritApp";
import { createSpiritOsdkClient } from "../lib/spirit-osdk-client";

describe("SpiritApp accessible UI & OSDK workflows", () => {
  it("supports ARIA tabs & keyboard navigation, renders 3D Spirit SVG, SAMHSA 8 dimensions, Home axiom, and stop control", async () => {
    const bundle = createSpiritOsdkClient({ preferTauriBridge: false });
    render(
      <ItonamiOsdkRoot client={bundle.client}>
        <SpiritApp bundle={bundle} />
      </ItonamiOsdkRoot>,
    );

    // Wait for OSDK initial load
    await waitFor(() => {
      expect(screen.getByText(/Calm Anchor/i)).toBeInTheDocument();
    });

    // Tab 1: 3D Spirit SVG manifold renders nodes and spectral metrics
    const svg = screen.getByRole("img", { name: /Spirit 3D テンセグリティ可視化/ });
    expect(svg).toBeInTheDocument();
    expect(screen.getByText(/Spectral Gap:/i)).toBeInTheDocument();

    // Verify ARIA tablist and ArrowRight/End/Home keyboard navigation
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(6);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveAttribute("tabindex", "0");
    expect(tabs[1]).toHaveAttribute("tabindex", "-1");

    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[1]).toHaveFocus();

    // Tab 2: SAMHSA 8 dimensions & device-only/non-diagnostic notice (no cohort/ranking, no cross-dimension average)
    expect(screen.getByText(/端末内完結・群体比較なし \(G8\)・非診断 \(G3\)/)).toBeInTheDocument();
    expect(screen.getByText(/SAMHSA \/ Swarbrick 8 次元/)).toBeInTheDocument();
    expect(screen.getByText(/評価可能次元数 \(非合算・次元別参照\)/)).toBeInTheDocument();
    expect(screen.queryByText(/local-index-milli/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/情緒 \(Emotional\)/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/精神・意味 \(Spiritual\)/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/leaderboard|peer ranking|全国順位|cohort percentile/i)).not.toBeInTheDocument();

    // Move to Tab 3 (Attunement) -> always-visible immediate stop control
    fireEvent.keyDown(tabs[1], { key: "ArrowRight" });
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("button", { name: /即時停止する \(OSDK\)/ }).length).toBeGreaterThan(0);

    // Move to Tab 4 (Home / Place Memory) -> axiom + register-domestic-place OSDK dialog flow
    fireEvent.keyDown(tabs[2], { key: "ArrowRight" });
    expect(tabs[3]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/家には思い出がつく、spirit が残りやすい/)).toBeInTheDocument();

    const registerTrigger = screen.getByRole("button", { name: /家・空間を登録 \(OSDK\)/ });
    fireEvent.click(registerTrigger);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText(/OSDK VALIDATE_ONLY 済/)).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: /実行を確定/ });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "アトリエの書棚前" })).toBeInTheDocument();
    });

    // End / Home keyboard navigation across tabs
    fireEvent.keyDown(tabs[3], { key: "ArrowRight" });
    expect(tabs[4]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/研究ステージ構成/)).toBeInTheDocument();

    fireEvent.keyDown(tabs[4], { key: "End" });
    expect(tabs[5]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("spirit-deck-field-view")).toBeInTheDocument();

    fireEvent.keyDown(tabs[5], { key: "Home" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });
});
