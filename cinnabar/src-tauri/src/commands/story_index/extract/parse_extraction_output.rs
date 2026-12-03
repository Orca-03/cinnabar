use serde_json::Value;

/// Python prints logs and then one JSON line. Returns that line as a list of results.
pub fn parse_extraction_output(stdout: &str) -> Result<Vec<Value>, String> {
    let last_line = stdout
        .lines()
        .rev()
        .find(|line| !line.trim().is_empty())
        .ok_or("Python printed nothing")?;
    serde_json::from_str(last_line).map_err(|e| format!("Could not read Python output: {e}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_the_last_line_after_logs() {
        assert_eq!(parse_extraction_output("loading model\n[{\"a\":1}]\n").unwrap().len(), 1);
    }

    #[test]
    fn fails_on_empty_output() {
        assert!(parse_extraction_output("\n").is_err());
    }

    #[test]
    fn fails_on_bad_json() {
        assert!(parse_extraction_output("not json").is_err());
    }
}