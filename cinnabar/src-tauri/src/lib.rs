// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_opener::init())
    .manage(commands::story_index::search::search_state::SearchState::default())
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
            commands::story_index::extract::extract::extract,
            commands::story_index::output::read_batch_outputs::read_batch_outputs,
            commands::story_index::output::load_output_batches::load_output_batches,
            commands::story_index::browse::list_entry_files::list_entry_files,
            commands::story_index::browse::read_entry_file::read_entry_file,
            commands::story_index::search::reload_search_index::reload_search_index,
            commands::story_index::search::search_project::search_project,
            commands::story_index::search::search_project_files::search_project_files,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
  