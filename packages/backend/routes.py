from flask import Flask, jsonify, request, Response, stream_with_context
from flask_cors import CORS
from rag_pipeline import get_rag_answer

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    if not data or "message" not in data:
        return jsonify({"error": "No 'message' key provided in JSON body"}), 400

    history = data.get("history", [])

    try:
        return Response(
            stream_with_context(get_rag_answer(data["message"], history)),
            mimetype="text/plain",
        )
    except Exception as e:
        print(f"An error occurred during chat processing: {e}")
        return jsonify({"error": "An internal server error occurred"}), 500
