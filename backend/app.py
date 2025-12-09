from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from utils.image_processing import validate_image
from model.ocr_model import OCRModel
from PIL import Image
import io

app = Flask(__name__)
CORS(app)

# Initialize OCR Model
ocr_model = OCRModel()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "Sinhala OCR API"}), 200

@app.route('/upload', methods=['POST'])
def upload_image():
    if 'image' not in request.files:
        return jsonify({"error": "No image part"}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        # Read image using Pillow
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes))

        # Validate Image
        validation_result = validate_image(image)
        if not validation_result['valid']:
            return jsonify({"error": validation_result['message']}), 400

        # Run OCR
        ocr_result = ocr_model.predict(image)
        
        return jsonify({
            "success": True,
            "text": ocr_result['text'],
            "confidence": ocr_result['confidence'],
            "segments": ocr_result['segments']
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
