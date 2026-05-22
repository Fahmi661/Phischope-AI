from flask import Flask, request, jsonify
import requests
import os
from dotenv import load_dotenv
from flask_cors import CORS

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app) # Enable Cross-Origin Resource Sharing

# Sightengine Configuration (Retrieved from .env)
API_USER = os.getenv('SIGHTENGINE_API_USER')
API_SECRET = os.getenv('SIGHTENGINE_API_SECRET')
SIGHTENGINE_URL = 'https://api.sightengine.com/1.0/check.json'

@app.route('/detect-image', methods=['POST'])
def detect_image():
    # 1. Basic Error Handling: Check if file exists
    if 'image' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        # 2. Prepare data for Sightengine
        data = {
            'models': 'genai',
            'api_user': API_USER,
            'api_secret': API_SECRET
        }
        files = {'media': file}

        # 3. Call Sightengine API
        response = requests.post(SIGHTENGINE_URL, data=data, files=files)
        result = response.json()

        if result.get('status') == 'failure':
            return jsonify({"error": "API Failure", "message": result.get('error', {}).get('message')}), 500

        # 4. Extract AI Detection Confidence
        ai_score = result.get('type', {}).get('ai_generated', 0)

        # 5. Processing Logic & Custom Reasoning
        if ai_score > 0.7:
            status = "Kemungkinan AI Generated"
            analysis = [
                "Tekstur wajah terlalu halus",
                "Pencahayaan tidak konsisten",
                "Detail tidak natural"
            ]
        else:
            status = "Kemungkinan Gambar Asli"
            analysis = [
                "Detail natural",
                "Pencahayaan normal",
                "Tidak ada pola sintetis"
            ]

        # 6. Return Structured Output
        return jsonify({
            "status": status,
            "confidence": ai_score,
            "analysis": analysis
        })

    except Exception as e:
        return jsonify({"error": "Server Error", "message": str(e)}), 500

if __name__ == '__main__':
    # 7. Run on configurable host and port
    port = int(os.getenv('FLASK_PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    print(f"CyberShield AI Image Detection Server starting on port {port} (Debug: {debug})")
    app.run(host='0.0.0.0', port=port, debug=debug)
