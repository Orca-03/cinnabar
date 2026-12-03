/// Removes the lines that start with `<file_path>: ` and adds `new_line` at the end.
pub fn replace_source_lines(text: &str, file_path: &str, new_line: &str) -> String {
    let prefix = format!("{file_path}: ");
    let mut lines: Vec<&str> = text.lines().filter(|line| !line.starts_with(&prefix)).collect();
    lines.push(new_line);
    format!("{}\n", lines.join("\n"))
}

#[cfg(test)]
mod tests {
    use super::*;

    const ENTRY: &str = "# Elias\n\n## Sources\n\nA.txt: 1-2\n";

    #[test]
    fn replaces_the_same_files_line() {
        assert_eq!(replace_source_lines(ENTRY, "A.txt", "A.txt: 3-4"), "# Elias\n\n## Sources\n\nA.txt: 3-4\n");
    }

    #[test]
    fn adds_a_line_for_a_new_file() {
        assert_eq!(replace_source_lines(ENTRY, "B.txt", "B.txt: 5-6"), format!("{ENTRY}B.txt: 5-6\n"));
    }

    #[test]
    fn a_file_with_the_same_ending_is_not_touched() {
        let text = "x\nTest Folder/Test.txt: 1-2\n";
        assert_eq!(replace_source_lines(text, "Test.txt", "Test.txt: 3-4"), format!("{text}Test.txt: 3-4\n"));
    }
}