# Cinnabar

Cinnabar is an automatic encyclopedia generator. 
It reads imported files and creates encyclopedia entries based on entities extracted from text.

Uses Tauri, Tailwind, React, TypeScript, Vite

# Set-up

### Create python virtual environment

```powershell
cd engine
python -m venv .venv
```

### Install BookNLP, Spacy, and Gliner

```powershell
python -m pip install booknlp spacy gliner
python -m spacy download en_core_web_sm
```

# Use virtual environment

Run this command to use GLiNER and BookNLP 

```powershell
cd \cinnabar\cinnabar\
.\engine\.venv\Scripts\Activate.ps1
```

# Activate Unit Tests

```
python -m unittest -v test_parser.p
```

pytest

```
pip install pytest
pytest -v
```


# Troubleshoot 

### BookNLP error in Windows

Go to virtual environment

```text
.venv\lib\site-packages\booknlp\english\entity_tagger.py
```

Change line 22 from:

```python
self.model.load_state_dict(torch.load(model_file, map_location=device))
```

to:

```python
self.model.load_state_dict(torch.load(model_file, map_location=device), strict=False)

```