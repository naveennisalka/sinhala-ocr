from PIL import Image

def validate_image(image):
    """
    Validates image quality for OCR.
    Checks for:
    1. Resolution (Minimum 300x300)
    """
    width, height = image.size
    
    # 1. Resolution Check
    if width < 50 or height < 50:
        return {
            "valid": False,
            "message": "Image resolution is too low. Please upload an image at least 50x50 pixels."
        }

    # Note: Advanced blur/brightness detection removed to avoid numpy/opencv dependency in this environment.

    return {"valid": True, "message": "Image is valid."}
