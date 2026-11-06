Fix these errors. Not the warning only the errors
Keep the file hierarchy. Only change rust tauri src not the others.
I run npm tauri dev. Only say when you are finished fixing. I'll pause the loop and test it myself. Don't test it yourself.

IVITE v7.3.7  ready in 1400 ms

  ➜  Local:   http://localhost:1420/
     Running DevCommand (`cargo  run --no-default-features --color always --`)
        Info Watching C:\cinnabar\cinnabar\src-tauri for changes...
   Compiling cinnabar v0.1.0 (C:\cinnabar\cinnabar\src-tauri)
error: expected one of `::`, `;`, or `as`, found doc comment `/// The first project name that has no folder yet: "New Project", "New Project 2", and so on.`
 --> src\commands\projects\add_project.rs:9:1
  |
1 | use tauri::AppHandle
  |                     - expected one of `::`, `;`, or `as`
...
9 | /// The first project name that has no folder yet: "New Project", "New Project 2", and so on.
  | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ unexpected token
  |
help: add a space before the last `/` to write a regular comment
  |
9 | // / The first project name that has no folder yet: "New Project", "New Project 2", and so on.
  |   +

error[E0433]: cannot find `__tauri_command_name_add_project` in `add_project`
  --> src\lib.rs:11:25
   |
11 |           .invoke_handler(tauri::generate_handler![
   |  _________________________^
12 | |             commands::images::read_image,
13 | |            // Projects commands
14 | |             commands::projects::add_project::add_project,
15 | |             commands::projects::find_project::find_project,
16 | |         ])
   | |_________^ could not find `__tauri_command_name_add_project` in `add_project`
   |
   = note: this error originates in the macro `tauri::generate_handler` (in Nightly builds, run with -Z macro-backtrace for more info)

error[E0433]: cannot find `__cmd__add_project` in `add_project`
  --> src\lib.rs:14:46
   |
14 |             commands::projects::add_project::add_project,
   |                                              ^^^^^^^^^^^ could not find `__cmd__add_project` in `add_project`

warning: unused import: `std::path::Path`                   
 --> src\lib.rs:2:5
  |
2 | use std::path::Path;
  |     ^^^^^^^^^^^^^^^
  |
  = note: `#[warn(unused_imports)]` (part of `#[warn(unused)]`) on by default

warning: unused import: `std::fs`                           
 --> src\commands\projects\mod.rs:1:5
  |
1 | use std::fs;
  |     ^^^^^^^

warning: unused import: `Path`                              
 --> src\commands\projects\mod.rs:2:17
  |
2 | use std::path::{Path, PathBuf};
  |                 ^^^^

warning: unused imports: `Value` and `json`
 --> src\commands\projects\mod.rs:3:18
  |
3 | use serde_json::{json, Value};
  |                  ^^^^  ^^^^^

error[E0599]: no method named `path` found for reference `&AppHandle` in the current scope
  --> src\commands\projects\mod.rs:16:20
   |
16 |     let home = app.path().home_dir().map_err(|e| e.to_string())?;
   |                    ^^^^ method not found in `&AppHandle`
   |
   = help: items from traits can only be used if the trait is in scope
help: trait `Manager` which provides `path` is implemented but not in scope; perhaps you want to import it
   |
 1 + use tauri::Manager;
   |

Some errors have detailed explanations: E0433, E0599.       
For more information about an error, try `rustc --explain E0433`.
warning: `cinnabar` (lib) generated 4 warnings              
error: could not compile `cinnabar` (lib) due to 4 previous errors; 4 warnings emitted




