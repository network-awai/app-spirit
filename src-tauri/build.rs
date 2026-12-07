fn main() {
    tauri_build::try_build(
        tauri_build::Attributes::new().app_manifest(
            tauri_build::AppManifest::new().commands(&[
                "spirit_osdk_request",
                "spirit_host_status",
            ]),
        ),
    )
    .expect("Awai Spirit Tauri build configuration failed");
}
