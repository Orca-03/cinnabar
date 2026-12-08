const K1: f64 = 1.2;
const B: f64 = 0.75;

/// BM25 score of one term in one document. `tf`: times it appears there. `df`: documents that have
/// it. `length` and `average_length`: term counts of this document and of the average document.
pub fn bm25(tf: u32, df: usize, total_docs: usize, length: usize, average_length: f64) -> f64 {
    let n = total_docs as f64;
    let df = df as f64;
    let tf = tf as f64;
    let idf = (1.0 + (n - df + 0.5) / (df + 0.5)).ln();
    let norm = 1.0 - B + B * length as f64 / average_length.max(1.0);
    idf * tf * (K1 + 1.0) / (tf + K1 * norm)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_rarer_term_scores_higher() {
        assert!(bm25(1, 1, 10, 10, 10.0) > bm25(1, 9, 10, 10, 10.0));
    }

    #[test]
    fn repeats_help_with_diminishing_returns() {
        let (a, b, c) = (bm25(1, 2, 10, 10, 10.0), bm25(2, 2, 10, 10, 10.0), bm25(3, 2, 10, 10, 10.0));
        assert!(a < b && b < c && (c - b) < (b - a));
    }

    #[test]
    fn longer_documents_score_lower() {
        assert!(bm25(1, 2, 10, 5, 10.0) > bm25(1, 2, 10, 20, 10.0));
    }
}
