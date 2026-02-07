from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Tuple
import os
import uuid

from services.ocr_service import OCRService, OCRResult as ServiceOCRResult
from .projects import get_project_path

router = APIRouter()
ocr_service = OCRService()

UPLOAD_DIR = "uploads"

class OCRRequest(BaseModel):
    file_id: str
    project_id: Optional[str] = None
    filename: Optional[str] = None
    language: Optional[str] = "jpn"
    detections: Optional[List[dict]] = None  # Can pass detections to OCR specific regions

class OCRTextResult(BaseModel):
    id: str
    text: str
    confidence: float
    bbox: Optional[List[int]] = None

class OCRResponse(BaseModel):
    task_id: str
    status: str
    results: List[OCRTextResult]

@router.post("/ocr", response_model=OCRResponse)
async def ocr_async(request: OCRRequest):
    """Run OCR asynchronously"""
    task_id = str(uuid.uuid4())
    
    # Find file (similar logic to detect.py)
    filepath = None
    
    if request.project_id:
        project_path = get_project_path(request.project_id)
        if request.filename:
            p = os.path.join(project_path, "images", request.filename)
            if os.path.exists(p):
                filepath = p
        
        if not filepath:
            for ext in ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff']:
                p = os.path.join(project_path, "images", f"{request.file_id}{ext}")
                if os.path.exists(p):
                    filepath = p
                    break
    
    if not filepath:
        if request.filename:
            p = os.path.join(UPLOAD_DIR, request.filename)
            if os.path.exists(p):
                filepath = p

        if not filepath:
            for ext in ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff']:
                path = os.path.join(UPLOAD_DIR, f"{request.file_id}{ext}")
                if os.path.exists(path):
                    filepath = path
                    break
    
    if not filepath:
        raise HTTPException(404, "File not found")
    
    # Run OCR
    try:
        # If detections provided, OCR each region
        if request.detections:
            results = []
            for i, det in enumerate(request.detections):
                bbox = det.get('bbox', [])
                if len(bbox) == 4:
                    region = {
                        'x': bbox[0],
                        'y': bbox[1],
                        'width': bbox[2] - bbox[0],
                        'height': bbox[3] - bbox[1]
                    }
                    ocr_result = await ocr_service.recognize_region(filepath, region, request.language)
                    results.append({
                        "id": det.get('id', str(i)),
                        "text": ocr_result.text,
                        "confidence": ocr_result.confidence,
                        "bbox": bbox
                    })
        else:
            # OCR entire image
            ocr_result = await ocr_service.recognize(filepath, request.language)
            results = [{
                "id": "full",
                "text": ocr_result.text,
                "confidence": ocr_result.confidence,
                "bbox": None
            }]
    except Exception as e:
        raise HTTPException(500, f"OCR failed: {str(e)}")
    
    return {
        "task_id": task_id,
        "status": "completed",
        "results": results
    }

@router.post("/ocr/sync", response_model=OCRResponse)
async def ocr_sync(request: OCRRequest):
    """Run OCR synchronously"""
    return await ocr_async(request)

@router.get("/ocr/status/{task_id}")
async def get_ocr_status(task_id: str):
    """Get OCR task status"""
    return {"task_id": task_id, "status": "completed"}

@router.get("/ocr/languages")
async def get_languages():
    """Get supported OCR languages"""
    return {
        "jpn": "Japanese",
        "eng": "English",
        "kor": "Korean",
        "chi_sim": "Chinese (Simplified)",
        "chi_tra": "Chinese (Traditional)"
    }
