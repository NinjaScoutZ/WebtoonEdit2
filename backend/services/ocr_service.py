"""
OCR Service - Optical Character Recognition
Supports external OCR API integration (PratchayaOCR, Qwen, etc.)
"""
import os
import httpx
import cv2
import numpy as np
from typing import Dict, List, Optional
from dataclasses import dataclass
import logging

logger = logging.getLogger(__name__)


@dataclass
class OCRResult:
    text: str
    confidence: float
    boxes: List[Dict]


class OCRService:
    """
    Service for recognizing text in manga/comic images.
    Supports external OCR APIs like PratchayaOCR plugins.
    """
    
    def __init__(self, api_url: Optional[str] = None):
        # Default to localhost:2322 which is common for PratchayaOCR
        self.api_url = api_url or os.getenv("OCR_API_URL", "http://localhost:2322/ocr")
        self.timeout = 60.0  # OCR can take longer
    
    async def recognize(self, image_path: str, language: str = "jpn") -> OCRResult:
        """
        Recognize text in an image.
        
        Args:
            image_path: Path to image file
            language: Language code (jpn, eng, kor, chi_sim, chi_tra)
            
        Returns:
            OCRResult with detected text and confidence
        """
        # Load image
        if isinstance(image_path, str):
            image = cv2.imread(image_path)
        else:
            image = image_path
            
        if image is None:
            return OCRResult(text="", confidence=0.0, boxes=[])
        
        return await self._api_recognize(image, language)
    
    async def _api_recognize(self, image: np.ndarray, language: str) -> OCRResult:
        """Recognize text using remote API"""
        try:
            # Encode image to bytes
            _, img_encoded = cv2.imencode('.jpg', image)
            img_bytes = img_encoded.tobytes()
            
            # Send to API
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                files = {'upload': ('image.jpg', img_bytes, 'image/jpeg')}
                data = {'lang': language}  # Some OCR APIs accept language parameter
                
                response = await client.post(self.api_url, files=files, data=data)
                
                if response.status_code == 200:
                    result_data = response.json()
                    return self._parse_response(result_data)
                else:
                    logger.error(f"OCR API error: {response.status_code}")
                    return OCRResult(text="", confidence=0.0, boxes=[])
                    
        except httpx.ConnectError:
            logger.warning("OCR API not available. Please start an OCR service.")
            return OCRResult(text="[OCR service not running]", confidence=0.0, boxes=[])
        except Exception as e:
            logger.error(f"OCR error: {e}")
            return OCRResult(text="", confidence=0.0, boxes=[])
    
    def _parse_response(self, data: dict) -> OCRResult:
        """Parse OCR API response"""
        # Generic parsing - adjust based on your OCR API format
        # Common formats:
        # 1. {'text': 'result', 'confidence': 0.95}
        # 2. {'result': {'text': 'result'}, 'confidence': 0.95}
        # 3. {'lines': [{'text': '...', 'confidence': 0.9}]}
        
        text = ""
        confidence = 0.0
        boxes = []
        
        if 'text' in data:
            text = data['text']
            confidence = data.get('confidence', 1.0)
        elif 'result' in data and isinstance(data['result'], dict):
            text = data['result'].get('text', '')
            confidence = data.get('confidence', 1.0)
        elif 'lines' in data:
            lines = data['lines']
            texts = []
            confs = []
            for line in lines:
                if isinstance(line, dict):
                    texts.append(line.get('text', ''))
                    confs.append(line.get('confidence', 1.0))
                    boxes.append(line.get('box', {}))
            text = '\n'.join(texts)
            confidence = sum(confs) / len(confs) if confs else 0.0
        
        return OCRResult(text=text, confidence=confidence, boxes=boxes)
    
    async def recognize_region(self, image_path: str, region: Dict, language: str = "jpn") -> OCRResult:
        """
        Recognize text in a specific region of an image.
        
        Args:
            image_path: Path to image
            region: {'x': int, 'y': int, 'width': int, 'height': int}
            language: Language code
        """
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            return OCRResult(text="", confidence=0.0, boxes=[])
        
        x = region.get('x', 0)
        y = region.get('y', 0)
        w = region.get('width', image.shape[1])
        h = region.get('height', image.shape[0])
        
        # Crop region
        cropped = image[y:y+h, x:x+w]
        
        return await self._api_recognize(cropped, language)


# Singleton instance
ocr_service = OCRService()
