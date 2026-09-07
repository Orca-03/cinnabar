from booknlp.booknlp import BookNLP

sample_text = """
"I don't think we should go in there," Arthur said nervously.
Ford looked at him, adjusting his coat. "It's fine, Arthur. Trust me."
Arthur sighed and followed Ford into the glowing cavern.
"""

input_file = "test_input.txt"
output_dir = "test_output/"
book_id = "sample_test"

with open(input_file, "w", encoding="utf-8") as f:
    f.write(sample_text)

params = {
    "pipeline": "entity,quote,supersense,event,coref", 
    "model": "small" 
}

booknlp = BookNLP("en", params)
booknlp.process(input_file, output_dir, book_id)

print(f"\nProcessing complete! Check output files inside '{output_dir}'.")