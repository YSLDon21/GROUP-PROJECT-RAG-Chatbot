# Backend

This directory contains the Flask Python API for the AI chatbot.

## Prerequisites

- Python 3.8+
- pip

## Installation

### 1. Create the virtual environment

`python -m venv venv`

This command only needs to be run once. It creates an isolated environment for the project's dependencies.

### 2. Activate the virtual environment

On macOS / Linux:

`source venv/bin/activate`

On Windows:

`.\venv\Scripts\activate`

This needs to be run every time you start a new terminal session.

### 3. Install dependencies

`pip install -r requirements.txt`

This reads `requirements.txt` and installs the required packages.

### 4. Run the local LLM via docker

`ollama run {model}`

`{model}` can be changed via the `LLM` var. e.g.: `llama3.2:3b`

### 5. Run the server

`python app.py`

The server will now be running and listening for requests at `http://127.0.0.1:5001`.

## Linter

Ruff is used for linting python.

To check for errors, run:

`ruff check .`

To fix errors, run:

`ruff format .`

## API

- `POST /api/chat` - this is the primary endpoint for the chatbot

  Request body:

  ```json
  {
    "message": "Question here..."
  }
  ```

  Success response (200 OK):

  ```json
  {
    "answer": "Response..."
  }
  ```

  Error response (400/500):

  ```json
  {
    "error": "A description of the error."
  }
  ```

## Debugging

In case you get errors locally when querying the model, you might need to rebuild the `chroma_store` database:

```python packages/backend/notebooks/build_index.py```
