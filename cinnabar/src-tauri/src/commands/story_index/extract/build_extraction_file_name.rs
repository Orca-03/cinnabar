/// `2026-11-27_Test.txt.json` from a batch file's relative path and a date.
pub fn build_extraction_file_name(relative_path: &str, date: &str) -> String {
    let file_name = relative_path.rsplit('/').next().unwrap_or(relative_path);
    format!("{date}_{file_name}.json")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_only_the_file_name() {
        assert_eq!(build_extraction_file_name("Test Folder/Test.txt", "2026-11-27"), "2026-11-27_Test.txt.json");
    }

    #[test]
    fn works_without_a_folder() {
        assert_eq!(build_extraction_file_name("Test.txt", "2026-11-27"), "2026-11-27_Test.txt.json");
    }
}