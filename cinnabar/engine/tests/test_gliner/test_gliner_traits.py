import json
from gliner import GLiNER

def test_gliner_traits():
    # 1. Load GLiNER model
    print("Loading GLiNER model...")
    model = GLiNER.from_pretrained("gliner-community/gliner_medium-v2.5")

    # 2. Test Passage with mixed physical descriptions and personality traits
    passage_1 = (
        "Elizabeth possessed a lively, playful disposition and dark eyes. "
        "Her obstinate nature annoyed Darcy, though he could not deny her light and pleasing figure."
    )

    passage_2 = (
        "Harry was small and skinny for his age, with jet black hair, bright green eyes, "
        "and a thin scar. He was quiet and remarkably patient despite Dudley's constant bullying."
    )

    # 3. Define target labels
    labels = ["physical appearance", "personality trait"]

    # 4. Predict
    print("\n--- TEST 1: Pride and Prejudice Passage ---")
    results_1 = model.predict_entities(passage_1, labels, threshold=0.30)
    for ent in results_1:
        print(f"[{ent['label'].upper()}] -> '{ent['text']}' (Score: {ent['score']:.2f})")

    print("\n--- TEST 2: Harry Potter Passage ---")
    results_2 = model.predict_entities(passage_2, labels, threshold=0.30)
    for ent in results_2:
        print(f"[{ent['label'].upper()}] -> '{ent['text']}' (Score: {ent['score']:.2f})")

if __name__ == "__main__":
    test_gliner_traits()