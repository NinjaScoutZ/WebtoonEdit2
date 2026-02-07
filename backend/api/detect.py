from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os
import uuid

from services.detection_service import DetectionService
from .projects import get_project_path

router = APIRouter()
detection_service = DetectionService()

UPLOAD_DIR = "uploads"

class DetectRequest(BaseModel):
    file_id: str
    project_id: Optional[str] = None
    model: Optional[str] = "default"
    conf_threshold: Optional[float] = 0.5
    filename: Optional[str] = None # Added because file_id might not preserve extension in frontend logic sometimes

class DetectResponse(BaseModel):
    task_id: str
    status: str
    detections: List[dict]

@router.post("/detect", response_model=DetectResponse)
async def detect_async(request: DetectRequest):
    """Run detection asynchronously"""
    task_id = str(uuid.uuid4())
    
    # Find file
    filepath = None
    
    # Check if project_id is provided
    if request.project_id:
        project_path = get_project_path(request.project_id)
        # Try to find file in project/images
        # If filename is provided use it, otherwise search by file_id
        if request.filename:
             p = os.path.join(project_path, "images", request.filename)
             if os.path.exists(p):
                 filepath = p
        
        if not filepath:
            # Search by file_id + extensions
            for ext in ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff']:
                p = os.path.join(project_path, "images", f"{request.file_id}{ext}")
                if os.path.exists(p):
                    filepath = p
                    break
    
    # Fallback to uploads dir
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
    
    # Run detection
    try:
        detections = detection_service.detect(
            filepath,
            conf_threshold=request.conf_threshold
        )
    except Exception as e:
        raise HTTPException(500, f"Detection failed: {str(e)}")
    
    return {
        "task_id": task_id,
        "status": "completed",
        "detections": detections
    }

@router.post("/detect/sync", response_model=DetectResponse)
async def detect_sync(request: DetectRequest):
    """Run detection synchronously"""
    return await detect_async(request)

@router.get("/detect/status/{task_id}")
async def get_detect_status(task_id: str):
    """Get detection task status"""
    return {"task_id": task_id, "status": "completed"}

@router.get("/detect/models")
async def get_models():
    """Get available detection models"""
    return ["default", "yolo", "manga-ocr"]

@router.get("/detect/types")
async def get_detection_types():
    """Get available detection types"""
    return ["balloon", "text", "all"]
