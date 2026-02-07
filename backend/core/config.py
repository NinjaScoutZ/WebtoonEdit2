"""
Configuration settings for the backend
"""

import os
from pathlib import Path


class Settings:
    """Application settings"""
    
    # Base paths
    BASE_DIR = Path(__file__).resolve().parent.parent
    
    # Server settings
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("PORT", "8000"))
    DEBUG = os.getenv("DEBUG", "false").lower() == "true"
    
    # CORS settings
    CORS_ORIGINS = [
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]
    
    # Upload settings
    UPLOAD_DIR = BASE_DIR / "uploads"
    RESULTS_DIR = BASE_DIR / "results"
    TEMP_DIR = BASE_DIR / "temp"
    
    # File upload limits
    MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
    ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff', '.tif'}
    
    # Image processing settings
    MAX_IMAGE_DIMENSION = 4096
    DEFAULT_QUALITY = 95
    
    # OCR settings
    OCR_MODEL = os.getenv("OCR_MODEL", "default")
    OCR_LANGUAGE = os.getenv("OCR_LANGUAGE", "ja")
    
    # Inpainting settings
    INPAINT_MODEL = os.getenv("INPAINT_MODEL", "lama")
    
    # Detection settings
    DETECTION_MODEL = os.getenv("DETECTION_MODEL", "yolo")
    DETECTION_CONFIDENCE = float(os.getenv("DETECTION_CONFIDENCE", "0.5"))


settings = Settings()
