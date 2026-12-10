use edit_distance::edit_distance as crate_edit_distance;

/// Levenshtein distance: the fewest single-letter inserts, deletes and changes that turn `a` into `b`.
pub fn edit_distance(a: &str, b: &str) -> usize {
    // let b: Vec<char> = b.chars().collect();
    // let mut row: Vec<usize> = (0..=b.len()).collect();
    // for (i, ca) in a.chars().enumerate() {
    //     let mut previous = row[0];
    //     row[0] = i + 1;
    //     for (j, cb) in b.iter().enumerate() {
    //         let current = row[j + 1];
    //         row[j + 1] = if ca == *cb { previous } else { 1 + previous.min(row[j]).min(row[j + 1]) };
    //         previous = current;
    //     }
    // }
    // row[b.len()]
    crate_edit_distance(a, b)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn known_distances() {
        assert_eq!(edit_distance("elias", "elias"), 0);
        assert_eq!(edit_distance("elias", "eliass"), 1);
        assert_eq!(edit_distance("kitten", "sitting"), 3);
        assert_eq!(edit_distance("", "abc"), 3);
    }
}
