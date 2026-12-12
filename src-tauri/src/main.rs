#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod applog;
mod sonar;

use tauri::Manager;

fn main() {
    applog::init();

    // WebKitGTK 4.1 con GPU NVIDIA aborta con "Could not create GBM EGL display: EGL_NOT_INITIALIZED".
    // Sin el renderizador DMA-BUF la ventana usa el camino normal de EGL (mismo arreglo que
    // Matematicas Teacher). Se puede seguir controlando con la variable de entorno si alguien la pone a mano.
    #[cfg(target_os = "linux")]
    if std::env::var("WEBKIT_DISABLE_DMABUF_RENDERER").is_err() {
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }

    tauri::Builder::default()
        .setup(|app| {
            // El archivo de logs vive en la carpeta de datos de la app.
            if let Ok(dir) = app.path().app_data_dir() {
                applog::set_dir(dir.join("logs"));
            }
            applog::set_header(format!(
                "Sonar Report {} · {} {}",
                env!("CARGO_PKG_VERSION"),
                std::env::consts::OS,
                std::env::consts::ARCH
            ));
            sonar::init();
            log::info!("La app arrancó (versión {})", env!("CARGO_PKG_VERSION"));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // SonarQube (proxy de solo lectura)
            sonar::get_config,
            sonar::sonar_request,
            // Registro de la app (consola de logs)
            applog::get_logs,
            applog::clear_logs,
            applog::log_from_ui,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}