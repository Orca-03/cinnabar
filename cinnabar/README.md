# Set-up

Create python virtual environment
```powershell
cd engine
python -m venv .venv
.\.venv\Scripts\Activate.ps1

```

Install BookNLP, Spacy, and Gliner

```powershell
python -m pip install booknlp spacy gliner
python -m spacy download en_core_web_sm

```

BookNLP error in Windows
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

Use virtual environment

```powershell
cd \cinnabar\cinnabar\
.\engine\.venv\Scripts\Activate.ps1

```

Tests unit test
```
python -m unittest -v test_parser.p
```
pytest
```
pip install pytest
pytest -v
```


# Tauri + React + Typescript

This template should help get you started developing with Tauri, React and Typescript in Vite.

## Recommended IDE Setup

* [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

