import { createClient, type Client } from "@osdk/client";
import { LocalFoundryV2Engine } from "./local-foundry-v2";
import { isDeviceOnlyOsdkRequest } from "./semantic-ui-bridge";
import { isTauriHostAvailable, tauriOsdkProxy } from "./tauri-ipc";

export const DEFAULT_SPIRIT_OSDK_URL = "http://127.0.0.1:8788";
export const DEFAULT_SPIRIT_ONTOLOGY_RID = "ri.ontology.yataverse.ontology.spirit";

export type SpiritRoute = "yataverse-loopback" | "local-inprocess";

export interface SpiritRouteState {
  route: SpiritRoute;
  fallbackReason: string | null;
}

export interface SpiritClientBundle {
  client: Client;
  engine: LocalFoundryV2Engine;
  getRouteState: () => SpiritRouteState;
  subscribeRoute: (listener: () => void) => () => void;
  runWithBoundRoute: <T>(route: SpiritRoute, fn: () => Promise<T>) => Promise<T>;
}

export function createSpiritOsdkClient(options?: {
  baseUrl?: string;
  ontologyRid?: string;
  engine?: LocalFoundryV2Engine;
  preferTauriBridge?: boolean;
  onRouteChange?: (state: SpiritRouteState) => void;
}): SpiritClientBundle {
  const engine = options?.engine ?? new LocalFoundryV2Engine();
  const baseUrl = options?.baseUrl ?? DEFAULT_SPIRIT_OSDK_URL;
  const ontologyRid = options?.ontologyRid ?? DEFAULT_SPIRIT_ONTOLOGY_RID;
  const localFetch = engine.createFetch();
  const routeListeners = new Set<() => void>();

  let activeBoundRoute: SpiritRoute | null = null;
  let routeState: SpiritRouteState = {
    route: "local-inprocess",
    fallbackReason: isTauriHostAvailable()
      ? null
      : "ブラウザ / テストモード (端末内インプロセス Foundry v2)",
  };

  const updateRoute = (next: SpiritRouteState) => {
    if (routeState.route !== next.route || routeState.fallbackReason !== next.fallbackReason) {
      routeState = next;
      options?.onRouteChange?.(routeState);
      for (const listener of routeListeners) {
        listener();
      }
    }
  };

  const fetchImpl: typeof fetch = async (input, init) => {
    const useTauri = (options?.preferTauriBridge ?? true) && isTauriHostAvailable();
    const boundRoute = activeBoundRoute;
    const urlStr =
      typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const url = new URL(urlStr, baseUrl);
    const method = (init?.method ?? "GET").toUpperCase();
    const parsedBody =
      typeof init?.body === "string" && init.body.trim().length > 0
        ? JSON.parse(init.body)
        : undefined;

    // G2 fail-closed gate: personal types & deviceOnlyFlag=true payloads may NEVER leave via yataverse-loopback
    if (boundRoute === "yataverse-loopback") {
      const deviceOnlyGuard = isDeviceOnlyOsdkRequest(url.pathname, parsedBody);
      if (deviceOnlyGuard.blocked) {
        throw new Error(deviceOnlyGuard.reason);
      }
    }

    if (!useTauri) {
      if (boundRoute === "yataverse-loopback") {
        throw new Error(
          "ROUTE_UNAVAILABLE_FAIL_CLOSED: yataverse-loopback 接続が利用できないため別経路への送信を中止しました。",
        );
      }
      updateRoute({
        route: "local-inprocess",
        fallbackReason: isTauriHostAvailable()
          ? null
          : "ブラウザ / テストモード (端末内インプロセス Foundry v2)",
      });
      return localFetch(input, init);
    }

    try {
      const response = await tauriOsdkProxy({
        method,
        path: `${url.pathname}${url.search}`,
        body: parsedBody,
        expectedRoute: boundRoute ?? undefined,
      });

      const resolvedRoute: SpiritRoute =
        response.route === "yataverse-loopback" ? "yataverse-loopback" : "local-inprocess";
      updateRoute({
        route: resolvedRoute,
        fallbackReason: response.fallbackReason ?? null,
      });

      return new Response(JSON.stringify(response.body), {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      if (boundRoute === "yataverse-loopback") {
        throw error;
      }
      updateRoute({
        route: "local-inprocess",
        fallbackReason: error instanceof Error ? error.message : String(error),
      });
      return localFetch(input, init);
    }
  };

  const client = createClient(
    baseUrl,
    ontologyRid,
    async () => "local-spirit-device-token",
    undefined,
    fetchImpl,
  );

  return {
    client,
    engine,
    getRouteState: () => routeState,
    subscribeRoute: (listener) => {
      routeListeners.add(listener);
      return () => {
        routeListeners.delete(listener);
      };
    },
    runWithBoundRoute: async (route, fn) => {
      activeBoundRoute = route;
      try {
        return await fn();
      } finally {
        activeBoundRoute = null;
      }
    },
  };
}
