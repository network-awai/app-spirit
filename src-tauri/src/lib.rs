pub mod gate;
pub mod osdk_bridge;
pub mod state;

use osdk_bridge::{OsdkBridge, OsdkProxyRequest, OsdkProxyResponse};
use serde::Serialize;
use state::SpiritStore;
use std::collections::HashMap;
use tauri::State;

pub struct SpiritHostState {
    pub bridge: OsdkBridge,
    pub store: SpiritStore,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SpiritHostStatus {
    pub app_id: String,
    pub ontology_rid: String,
    pub loopback_endpoint: String,
    pub object_counts: HashMap<String, usize>,
    pub checked_at: String,
}

#[tauri::command]
fn spirit_osdk_request(
    request: OsdkProxyRequest,
    state: State<'_, SpiritHostState>,
) -> OsdkProxyResponse {
    state.bridge.forward_or_fallback(&request, &state.store)
}

#[tauri::command]
fn spirit_host_status(state: State<'_, SpiritHostState>) -> SpiritHostStatus {
    SpiritHostStatus {
        app_id: "spirit".to_string(),
        ontology_rid: "ri.ontology.yataverse.ontology.spirit".to_string(),
        loopback_endpoint: state.bridge.endpoint().to_string(),
        object_counts: state.store.counts_summary(),
        checked_at: chrono::Utc::now().to_rfc3339(),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let host_state = SpiritHostState {
        bridge: OsdkBridge::default(),
        store: SpiritStore::in_memory(),
    };
    tauri::Builder::default()
        .manage(host_state)
        .invoke_handler(tauri::generate_handler![
            spirit_osdk_request,
            spirit_host_status,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Awai Spirit Tauri application");
}
