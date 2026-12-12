//! Proxy de SOLO LECTURA hacia la API de SonarQube (antes vivía en server.js).
//! El token nunca sale de esta máquina salvo hacia el servidor SonarQube configurado.
//!
//! La interfaz (`public/app.js`) llama al comando `sonar_request`: solo se permiten los
//! endpoints de la lista blanca y todos son de lectura.

use serde::Serialize;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::OnceLock;

/// Únicos endpoints permitidos (todos de lectura).
const ALLOWED_API: &[&str] = &[
    "/api/authentication/validate",
    "/api/server/version",
    "/api/components/search_projects",
    "/api/components/show",
    "/api/measures/component",
    "/api/measures/search",
    "/api/measures/search_history",
    "/api/qualitygates/project_status",
    "/api/project_analyses/search",
    "/api/new_code_periods/show",
    "/api/project_branches/list",
    "/api/hotspots/search",
    "/api/issues/search",
];

struct EnvCfg {
    sonar_url: String,
    token: String,
}

static ENV: OnceLock<EnvCfg> = OnceLock::new();
static CLIENT: OnceLock<reqwest::Client> = OnceLock::new();

fn cfg() -> &'static EnvCfg {
    ENV.get_or_init(read_env)
}

fn client() -> &'static reqwest::Client {
    CLIENT.get_or_init(reqwest::Client::new)
}

/// Se llama al arrancar: deja la configuración leída y registra un resumen (nunca el token).
pub fn init() {
    let c = cfg();
    log::info!(
        "Configuración: {} · token de .env: {}",
        if c.sonar_url.is_empty() { "(sin URL; se pedirá en la interfaz)" } else { &c.sonar_url },
        if c.token.is_empty() { "no" } else { "sí" }
    );
}

/// Lee `.env` junto al ejecutable o en el directorio actual (igual que hacía el server.js).
/// Las variables reales del entorno tienen prioridad sobre el archivo.
fn read_env() -> EnvCfg {
    let mut dirs: Vec<PathBuf> = Vec::new();
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            dirs.push(dir.to_path_buf());
        }
    }
    if let Ok(cwd) = std::env::current_dir() {
        dirs.push(cwd);
    }
    let mut file_vars: HashMap<String, String> = HashMap::new();
    for dir in dirs {
        let path = dir.join(".env");
        if path.is_file() {
            parse_env_file(&path, &mut file_vars);
            break;
        }
    }
    let pick = |key: &str| {
        std::env::var(key)
            .ok()
            .filter(|v| !v.trim().is_empty())
            .or_else(|| file_vars.get(key).cloned())
            .unwrap_or_default()
    };
    EnvCfg {
        sonar_url: normalize_base_url(&pick("SONAR_URL")),
        token: pick("SONAR_TOKEN"),
    }
}

fn parse_env_file(path: &Path, out: &mut HashMap<String, String>) {
    let Ok(content) = std::fs::read_to_string(path) else { return };
    for line in content.lines() {
        let Some((key, value)) = line.split_once('=') else { continue };
        let key = key.trim();
        if key.is_empty() || !key.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
            continue;
        }
        out.insert(key.to_string(), value.trim().trim_matches(|c| c == '"' || c == '\'').to_string());
    }
    log::info!("Configuración cargada de {}", path.display());
}

/// `"http://host[:puerto]/ruta"` sin barra final; `""` si la URL no es http/https válida.
fn normalize_base_url(raw: &str) -> String {
    let Ok(u) = url::Url::parse(raw.trim()) else { return String::new() };
    if u.scheme() != "http" && u.scheme() != "https" {
        return String::new();
    }
    let host = u.host_str().unwrap_or("");
    let host = if host.contains(':') { format!("[{host}]") } else { host.to_string() };
    // El puerto por defecto se omite (igual que URL.origin en JavaScript).
    let default_port = if u.scheme() == "https" { 443 } else { 80 };
    let port = match u.port_or_known_default() {
        Some(p) if p != default_port => format!(":{p}"),
        _ => String::new(),
    };
    format!("{}://{}{}{}", u.scheme(), host, port, u.path().trim_end_matches('/'))
}

/// Error con la misma forma que espera la interfaz: `{ message, status }`.
#[derive(Serialize)]
pub struct ApiError {
    pub message: String,
    pub status: u16,
}

/// Lo que antes devolvía el endpoint `/config` (ahora es el comando `get_config`).
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Config {
    pub sonar_url: String,
    pub has_env_token: bool,
}

#[tauri::command]
pub fn get_config() -> Config {
    let c = cfg();
    Config {
        sonar_url: c.sonar_url.clone(),
        has_env_token: !c.token.is_empty(),
    }
}

/// Token a usar: el de la interfaz tiene prioridad; el de `.env` solo se usa con la URL
/// de `.env` (nunca se envía a otro servidor). Misma regla que tenía el server.js.
fn pick_token(env_token: &str, custom: Option<String>, base_is_env: bool) -> String {
    custom
        .map(|t| t.trim().to_string())
        .filter(|t| !t.is_empty())
        .unwrap_or_else(|| if base_is_env { env_token.to_string() } else { String::new() })
}

#[tauri::command]
pub async fn sonar_request(
    path: String,
    params: HashMap<String, String>,
    token: Option<String>,
    base_url: Option<String>,
) -> Result<serde_json::Value, ApiError> {
    if !ALLOWED_API.contains(&path.as_str()) {
        log::warn!("Endpoint no permitido bloqueado: {}", path);
        return Err(ApiError { message: format!("Endpoint no permitido: {}", path), status: 403 });
    }
    let c = cfg();
    // URL del servidor elegida en la interfaz (o la de .env por defecto).
    let base = match base_url.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
        Some(custom) => normalize_base_url(&custom),
        None => c.sonar_url.clone(),
    };
    if base.is_empty() {
        return Err(ApiError {
            message: "URL de SonarQube inválida (debe empezar con http:// o https://)".into(),
            status: 400,
        });
    }
    let tok = pick_token(&c.token, token, base == c.sonar_url);
    if tok.is_empty() {
        return Err(ApiError { message: "Falta el token de SonarQube".into(), status: 401 });
    }

    let resp = client()
        .get(format!("{base}{path}"))
        .basic_auth(&tok, Some(""))
        .query(&params)
        .send()
        .await
        .map_err(|e| {
            let message = format!("No se pudo contactar SonarQube en {base}: {e}");
            log::error!("{message}");
            ApiError { message, status: 502 }
        })?;

    let status = resp.status().as_u16();
    let body: serde_json::Value = resp.json().await.unwrap_or(serde_json::Value::Null);
    if !(200..300).contains(&status) {
        // La misma extracción de mensaje que hacía la interfaz con el proxy anterior.
        let msg = body
            .get("error")
            .and_then(|e| e.as_str())
            .filter(|s| !s.is_empty())
            .map(String::from)
            .or_else(|| {
                body.get("errors")
                    .and_then(|e| e.as_array())
                    .map(|arr| {
                        arr.iter()
                            .filter_map(|x| x.get("msg"))
                            .filter_map(|m| m.as_str())
                            .collect::<Vec<_>>()
                            .join(", ")
                    })
                    .filter(|s| !s.is_empty())
            })
            .unwrap_or_else(|| format!("HTTP {status}"));
        log::error!("SonarQube respondió {status} en {path}: {msg}");
        return Err(ApiError { message: msg, status });
    }
    Ok(body)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normaliza_la_url_base() {
        assert_eq!(normalize_base_url("https://sonar.ejemplo.com/sonarqube/"), "https://sonar.ejemplo.com/sonarqube");
        assert_eq!(normalize_base_url("http://localhost:9000"), "http://localhost:9000");
        assert_eq!(normalize_base_url("https://host/"), "https://host");
        // El puerto por defecto no se incluye (igual que URL.origin en JavaScript).
        assert_eq!(normalize_base_url("https://host:443/ruta"), "https://host/ruta");
        assert_eq!(normalize_base_url("ftp://host"), "");
        assert_eq!(normalize_base_url("no es una url"), "");
        assert_eq!(normalize_base_url(""), "");
    }

    #[test]
    fn el_token_de_env_solo_se_ofrece_a_su_propia_url() {
        // Misma regla que server.js: el token de .env solo se usa con la URL de .env.
        assert_eq!(pick_token("squ_x", None, true), "squ_x");
        assert_eq!(pick_token("squ_x", None, false), "");
        assert_eq!(pick_token("squ_x", Some("squ_y".into()), false), "squ_y");
        assert_eq!(pick_token("", Some("   ".into()), true), "");
    }
}