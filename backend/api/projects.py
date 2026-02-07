from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os
import json
import shutil
import uuid
from datetime import datetime

router = APIRouter()

PROJECTS_DIR = "projects"
os.makedirs(PROJECTS_DIR, exist_ok=True)

class Project(BaseModel):
    id: str
    name: str
    created_at: str
    updated_at: str
    image_count: int = 0
    thumbnail_url: Optional[str] = None

class CreateProjectRequest(BaseModel):
    name: str

def get_project_path(project_id: str):
    return os.path.join(PROJECTS_DIR, project_id)

def load_project_metadata(project_id: str):
    path = os.path.join(get_project_path(project_id), "metadata.json")
    if not os.path.exists(path):
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def save_project_metadata(project_id: str, data: dict):
    path = os.path.join(get_project_path(project_id), "metadata.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

@router.get("/projects", response_model=List[Project])
async def list_projects():
    """List all projects"""
    projects = []
    if not os.path.exists(PROJECTS_DIR):
        return []
        
    for project_id in os.listdir(PROJECTS_DIR):
        metadata = load_project_metadata(project_id)
        if metadata:
            projects.append(Project(**metadata))
    
    # Sort by updated_at desc
    projects.sort(key=lambda x: x.updated_at, reverse=True)
    return projects

@router.post("/projects", response_model=Project)
async def create_project(request: CreateProjectRequest):
    """Create a new project"""
    project_id = str(uuid.uuid4())
    project_path = get_project_path(project_id)
    os.makedirs(project_path, exist_ok=True)
    
    # Create images subfolder
    os.makedirs(os.path.join(project_path, "images"), exist_ok=True)
    
    now = datetime.now().isoformat()
    project_data = {
        "id": project_id,
        "name": request.name,
        "created_at": now,
        "updated_at": now,
        "image_count": 0,
        "thumbnail_url": None
    }
    
    save_project_metadata(project_id, project_data)
    return Project(**project_data)

@router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    """Get project details"""
    metadata = load_project_metadata(project_id)
    if not metadata:
        raise HTTPException(404, "Project not found")
    return Project(**metadata)

@router.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    """Delete a project"""
    project_path = get_project_path(project_id)
    if os.path.exists(project_path):
        shutil.rmtree(project_path)
        return {"message": "Project deleted"}
    raise HTTPException(404, "Project not found")

@router.get("/projects/{project_id}/images/{filename}")
async def get_project_image(project_id: str, filename: str):
    """Serve a project image"""
    project_path = get_project_path(project_id)
    image_path = os.path.join(project_path, "images", filename)
    if os.path.exists(image_path):
        from fastapi.responses import FileResponse
        return FileResponse(image_path)
    raise HTTPException(404, "Image not found")

