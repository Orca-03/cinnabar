// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            commands::images::read_image,
           // Projects commands
            commands::projects::add_project::add_project,
            commands::projects::delete_project::delete_project,
            commands::projects::find_project::find_project,
            commands::projects::list_projects::list_projects,
            commands::story_index::import::import_files::plan_import::plan_import,
            commands::story_index::import::import_files::plan_import::plan_import,
            commands::story_index::import::batch::create_batch::create_batch,
            commands::story_index::import::batch::list_batches::list_batches,
            commands::story_index::import::import_execution::execute_import::execute_import,
            commands::story_index::import::batch::create_batch::create_batch,
            commands::extract::get_active_batch_info,
            commands::extract::run_python_extraction,
            commands::extract::save_extracted_files,
        ]
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

pub mod extract;
  