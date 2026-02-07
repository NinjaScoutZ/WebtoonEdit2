"""
Utility functions for the backend
"""

import uuid
import hashlib
from pathlib import Path
from typing import Optional
import logging

logger = logging.getLogger(__name__)


def generate_id() -> str:
    """Generate a unique ID"""
    return str(uuid.uuid4())


def generate_file_hash(file_path: Path) -> str:
    """Generate MD5 hash of a file"""
    hash_md5 = hashlib.md5()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            hash_md5.update(chunk)
    return hash_md5.hexdigest()


def get_file_extension(filename: str) -> str:
    """Get file extension in lowercase"""
    return Path(filename).suffix.lower()


def is_allowed_file(filename: str, allowed_extensions: set) -> bool:
    """Check if file has an allowed extension"""
    return get_file_extension(filename) in allowed_extensions


def sanitize_filename(filename: str) -> str:
    """Sanitize filename to remove unsafe characters"""
    # Remove path components
    filename = Path(filename).name
    # Replace unsafe characters
    unsafe_chars = '<>:"/\\|?*'
    for char in unsafe_chars:
        filename = filename.replace(char, '_')
    return filename


def format_file_size(size_bytes: int) -> str:
    """Format file size in human-readable format"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} TB"


def create_thumbnail_path(original_path: Path, thumbs_dir: Path) -> Path:
    """Create path for thumbnail image"""
    file_hash = generate_file_hash(original_path)
    ext = original_path.suffix
    return thumbs_dir / f"{file_hash}_thumb{ext}"


class TaskManager:
    """Simple in-memory task manager"""
    
    def __init__(self):
        self.tasks: dict = {}
    
    def create_task(self, task_type: str, data: dict) -> str:
        """Create a new task"""
        task_id = generate_id()
        self.tasks[task_id] = {
            "id": task_id,
            "type": task_type,
            "status": "pending",
            "progress": 0,
            "data": data,
            "result": None,
            "error": None
        }
        return task_id
    
    def get_task(self, task_id: str) -> Optional[dict]:
        """Get task by ID"""
        return self.tasks.get(task_id)
    
    def update_task(self, task_id: str, **kwargs):
        """Update task fields"""
        if task_id in self.tasks:
            self.tasks[task_id].update(kwargs)
    
    def complete_task(self, task_id: str, result: dict):
        """Mark task as complete"""
        self.update_task(task_id, status="complete", progress=100, result=result)
    
    def fail_task(self, task_id: str, error: str):
        """Mark task as failed"""
        self.update_task(task_id, status="failed", error=error)
    
    def delete_task(self, task_id: str):
        """Delete a task"""
        if task_id in self.tasks:
            del self.tasks[task_id]


# Global task manager instance
task_manager = TaskManager()
