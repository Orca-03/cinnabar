// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use std::path::Path;

const MAX_IMAGE_BYTES: u64 = 10 * 1024 * 1024;
const IMAGE_EXTENSIONS: [&str; 5] = ["png", "jpg", "jpeg", "webp", "gif"];

/// Whether the path ends in one of the allowed image extensions.
fn has_image_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .map(|ext| IMAGE_EXTENSIONS.contains(&ext.to_lowercase().as_str()))
        .unwrap_or(false)
}


/// Reads an image file and returns its raw bytes. Refuses other file types and files over 10 MB.
#[tauri::command]
fn read_image(path: String) -> Result<tauri::ipc::Response, String> {
    let path = Path::new(&path);
    if !has_image_extension(path) {
        return Err("Not an image file".into());
    }
    let size = std::fs::metadata(path).map_err(|e| e.to_string())?.len();
    if size > MAX_IMAGE_BYTES {
        return Err("Image is too large".into());
    }
    let bytes = std::fs::read(path).map_err(|e| e.to_string())?;
    Ok(tauri::ipc::Response::new(bytes))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![read_image])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
