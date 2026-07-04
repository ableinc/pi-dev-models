use std::fs;
use std::path::PathBuf;

fn models_path() -> PathBuf {
    let home = std::env::var("HOME").expect("HOME env var not set");
    PathBuf::from(home).join(".pi").join("agent").join("models.json")
}

#[tauri::command]
fn read_models() -> Result<String, String> {
    fs::read_to_string(models_path()).map_err(|e| e.to_string())
}

#[tauri::command]
fn write_models(content: String) -> Result<(), String> {
    let path = models_path();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::write(path, content).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![read_models, write_models])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
