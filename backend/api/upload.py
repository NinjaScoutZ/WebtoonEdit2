from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse
import os
import uuid
import shutil
from typing import Optional
from .projects import load_project_metadata, save_project_metadata, get_project_path

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff'}

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    project_id: Optional[str] = Form(None)
):
    """Upload an image file, optionally to a specific project"""
    ext = os.path.splitext(file.filename.lower())[1]
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Invalid file type. Allowed: {ALLOWED_EXTENSIONS}")
    
    file_id = str(uuid.uuid4())
    filename = f"{file_id}{ext}"
    
    if project_id:
        # Save to project directory
        project_path = get_project_path(project_id)
        if not os.path.exists(project_path):
            raise HTTPException(404, "Project not found")
            
        save_dir = os.path.join(project_path, "images")
        os.makedirs(save_dir, exist_ok=True)
        filepath = os.path.join(save_dir, filename)
        url = f"http://localhost:8001/projects/{project_id}/images/{filename}"
        
        # Update project metadata
        metadata = load_project_metadata(project_id)
        if metadata:
            metadata["image_count"] = metadata.get("image_count", 0) + 1
            if not metadata.get("thumbnail_url"):
                metadata["thumbnail_url"] = url
            save_project_metadata(project_id, metadata)
            
    else:
        # Save to temporary uploads
        filepath = os.path.join(UPLOAD_DIR, filename)
        url = f"http://localhost:8001/uploads/{filename}"
    
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return {
        "file_id": file_id,
        "filename": file.filename,
        "storage_filename": filename,
        "url": url,
        "project_id": project_id
    }

@router.get("/uploads/{file_id}")
async def get_uploaded_file(file_id: str):
    """Get uploaded image"""
    for ext in ALLOWED_EXTENSIONS:
        filepath = os.path.join(UPLOAD_DIR, f"{file_id}{ext}")
        if os.path.exists(filepath):
            return FileResponse(filepath)
    raise HTTPException(404, "File not found")

@router.delete("/upload/{file_id}")
async def delete_uploaded_file(file_id: str):
    """Delete uploaded image"""
    for ext in ALLOWED_EXTENSIONS:
        filepath = os.path.join(UPLOAD_DIR, f"{file_id}{ext}")
        if os.path.exists(filepath):
            os.remove(filepath)
            return {"message": "File deleted"}
    raise HTTPException(404, "File not found")
