/// Replaces this file's lines in one `## heading` section. Lines that start with `<file_path>: ` are
/// removed and `new_lines` are added at the end of the section. The section is created if it is
/// missing and there is something to add. Other files' lines and other sections are not touched.
pub fn replace_section_lines(text: &str, heading: &str, file_path: &str, new_lines: &[String]) -> String {
    let heading_line = format!("## {heading}");
    let prefix = format!("{file_path}: ");
    let lines: Vec<&str> = text.lines().collect();
    let Some(start) = lines.iter().position(|line| *line == heading_line) else {
        if new_lines.is_empty() {
            return text.to_string();
        }
        return format!("{}\n\n{heading_line}\n\n{}\n", text.trim_end(), new_lines.join("\n"));
    };
    let end = lines[start + 1..]
        .iter()
        .position(|line| line.starts_with("## "))
        .map_or(lines.len(), |offset| start + 1 + offset);
    let mut body: Vec<String> = lines[start + 1..end]
        .iter()
        .filter(|line| !line.trim().is_empty() && !line.starts_with(&prefix))
        .map(|line| line.to_string())
        .collect();
    body.extend(new_lines.iter().cloned());
    let mut out: Vec<String> = lines[..=start].iter().map(|line| line.to_string()).collect();
    out.push(String::new());
    out.extend(body);
    if end < lines.len() {
        out.push(String::new());
    }
    out.extend(lines[end..].iter().map(|line| line.to_string()));
    format!("{}\n", out.join("\n"))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn lines(items: &[&str]) -> Vec<String> {
        items.iter().map(|item| item.to_string()).collect()
    }

    #[test]
    fn creates_a_missing_section() {
        let text = replace_section_lines("# Elias\n", "Sources", "A.txt", &lines(&["A.txt: 1-2"]));
        assert_eq!(text, "# Elias\n\n## Sources\n\nA.txt: 1-2\n");
    }

    #[test]
    fn does_not_create_a_section_with_nothing_to_add() {
        assert_eq!(replace_section_lines("# Elias\n", "Appearance", "A.txt", &[]), "# Elias\n");
    }

    #[test]
    fn replaces_this_files_lines_and_keeps_other_files() {
        let text = "# E\n\n## Sources\n\nA.txt: 1-2\nB.txt: 3-4\n";
        let result = replace_section_lines(text, "Sources", "A.txt", &lines(&["A.txt: 9-9"]));
        assert_eq!(result, "# E\n\n## Sources\n\nB.txt: 3-4\nA.txt: 9-9\n");
    }

    #[test]
    fn leaves_other_sections_alone() {
        let text = "# E\n\n## Sources\n\nA.txt: 1-2\n\n## Appearance\n\nA.txt: 5-6 tall\n";
        let result = replace_section_lines(text, "Sources", "A.txt", &lines(&["A.txt: 9-9"]));
        assert_eq!(result, "# E\n\n## Sources\n\nA.txt: 9-9\n\n## Appearance\n\nA.txt: 5-6 tall\n");
    }

    #[test]
    fn a_file_with_the_same_ending_is_not_touched() {
        let text = "# E\n\n## Sources\n\nTest Folder/Test.txt: 1-2\n";
        let result = replace_section_lines(text, "Sources", "Test.txt", &lines(&["Test.txt: 3-4"]));
        assert_eq!(result, "# E\n\n## Sources\n\nTest Folder/Test.txt: 1-2\nTest.txt: 3-4\n");
    }

    #[test]
    fn an_empty_replacement_removes_the_files_lines() {
        let text = "# E\n\n## Appearance\n\nA.txt: 5-6 tall\n";
        assert_eq!(replace_section_lines(text, "Appearance", "A.txt", &[]), "# E\n\n## Appearance\n\n");
    }
}