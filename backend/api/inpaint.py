from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Tuple
import os
import uuid

from services.inpaint_service import InpaintService

router = APIRouter()
inpaint_service = InpaintService()

UPLOAD_DIR = "uploads"
RESULTS_DIR = "results"
os.makedirs(RESULTS_DIR, exist_ok=True)

class InpaintRequest(BaseModel):
    file_id: str
    bbox: Tuple[int, int, int, int]
    method: Optional[str] = "default"

class InpaintResponse(BaseModel):
    task_id: str
    status: str
    result_url: str

@router.post("/inpaint", response_model=InpaintResponse)
async def inpaint_async(request: InpaintRequest):
    """Run inpainting asynchronously"""
    task_id = str(uuid.uuid4())
    
    # Find file
    filepath = None
    ext = '.png'
    for e in ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff']:
        path = os.path.join(UPLOAD_DIR, f"{request.file_id}{e}")
        if os.path.exists(path):
            filepath = path
            ext = e
            break
    
    if not filepath:
        raise HTTPException(404, "File not found")
    
    # Run inpainting
    result_filename = f"{task_id}{ext}"
    result_path = os.path.join(RESULTS_DIR, result_filename)
    
    inpaint_service.inpaint(
        filepath,
        request.bbox,
        result_path,
        method=request.method
    )
    
    return {
        "task_id": task_id,
        "status": "completed",
        "result_url": f"/results/{result_filename}"
    }

@router.post("/inpaint/sync", response_model=InpaintResponse)
async def inpaint_sync(request: InpaintRequest):
    """Run inpainting synchronously"""
    return await inpaint_async(request)

@router.get("/inpaint/status/{task_id}")
async def get_inpaint_status(task_id: str):
    """Get inpainting task status"""
    return {"task_id": task_id, "status": "completed"}

@router.get("/inpaint/methods")
async def get_methods():
    """Get available inpainting methods"""
    return ["default", "lama", "opencv", "diffusion"]
