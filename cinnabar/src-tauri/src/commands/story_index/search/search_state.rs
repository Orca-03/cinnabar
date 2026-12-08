use std::sync::Mutex;

use super::build_index::Index;

/// The index of the project whose Search page is open: its path and the index.
#[derive(Default)]
pub struct SearchState(pub Mutex<Option<(String, Index)>>);
