import pytesseract
import os
from PIL import Image

class OCRModel:
    def __init__(self):
        # Set the path to the directory containing the trained data
        # Assuming the file is in the same directory as this script
        self.model_dir = os.path.dirname(os.path.abspath(__file__))
        
        # Verify the trained data file exists
        self.trained_data_path = os.path.join(self.model_dir, "sugathapala.traineddata")
        if not os.path.exists(self.trained_data_path):
            print(f"Warning: Trained data not found at {self.trained_data_path}")
        
        # Set TESSDATA_PREFIX environment variable
        # This is often more reliable than --tessdata-dir on Windows
        os.environ['TESSDATA_PREFIX'] = self.model_dir

    def predict(self, image):
        """
        Runs OCR on the image using the custom 'sugathapala' model.
        """
        try:
            # Configuration to use the custom language
            # We don't need --tessdata-dir here if TESSDATA_PREFIX is set
            custom_config = r'-l sugathapala'
            
            # Extract text
            text = pytesseract.image_to_string(image, config=custom_config)
            
            # Get confidence and segments (bounding boxes)
            # image_to_data returns a dict with keys: 'level', 'page_num', 'block_num', 'par_num', 'line_num', 'word_num', 'left', 'top', 'width', 'height', 'conf', 'text'
            data = pytesseract.image_to_data(image, config=custom_config, output_type=pytesseract.Output.DICT)
            
            segments = []
            total_conf = 0
            count = 0
            
            n_boxes = len(data['text'])
            for i in range(n_boxes):
                # Filter out low confidence/empty results
                # conf is -1 for non-text blocks
                if int(data['conf'][i]) > 0 and data['text'][i].strip(): 
                    segments.append({
                        "text": data['text'][i],
                        "box": [data['left'][i], data['top'][i], data['width'][i], data['height'][i]],
                        "confidence": float(data['conf'][i])
                    })
                    total_conf += float(data['conf'][i])
                    count += 1
            
            avg_confidence = (total_conf / count / 100.0) if count > 0 else 0.0
            
            return {
                "text": text.strip(),
                "confidence": round(avg_confidence, 2),
                "segments": segments
            }
            
        except Exception as e:
            print(f"OCR Error: {e}")
            # Fallback or error reporting
            return {
                "text": f"Error processing image: {str(e)}",
                "confidence": 0.0,
                "segments": []
            }
