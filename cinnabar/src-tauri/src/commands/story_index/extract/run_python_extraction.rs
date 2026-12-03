use std::path::{Path, PathBuf};
use std::process::Command;

/// The folder that holds `engine/` and `src-tauri/`. Dev only.
fn repo_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).parent().unwrap().to_path_buf()
}

/// Runs `engine.extract_terms` with the project's venv and returns what it printed. Dev only.
pub fn run_python_extraction(batch_json: &Path, project_folder: &Path) -> Result<String, String> {
    let root = repo_root();
    let output = Command::new(root.join("engine/.venv/Scripts/python.exe"))
        .current_dir(&root)
        .args(["-m", "engine.extract_terms"])
        .arg(batch_json)
        .arg(project_folder)
        .output()
        .map_err(|e| format!("Could not start Python: {e}"))?;
    if !output.status.success() {
        let errors = String::from_utf8_lossy(&output.stderr);
        return Err(errors.lines().last().unwrap_or("Python failed").to_string());
    }
    Ok(String::from_utf8_lossy(&output.stdout).into_owned())
}