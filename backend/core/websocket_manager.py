from fastapi import WebSocket
from typing import Dict, List
import json

class WebSocketManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.task_subscriptions: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        await websocket.send_json({
            "type": "connected",
            "message": "WebSocket connected"
        })

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        
        # Remove from all subscriptions
        for task_id, connections in self.task_subscriptions.items():
            if websocket in connections:
                connections.remove(websocket)

    async def send_message(self, websocket: WebSocket, message: dict):
        try:
            await websocket.send_json(message)
        except Exception:
            self.disconnect(websocket)

    async def broadcast(self, message: dict):
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)
        
        for conn in disconnected:
            self.disconnect(conn)

    async def send_progress(self, task_id: str, progress: int, message: str = ""):
        await self.broadcast({
            "type": "progress",
            "task_id": task_id,
            "progress": progress,
            "message": message
        })

    async def send_result(self, task_id: str, result: dict):
        await self.broadcast({
            "type": "result",
            "task_id": task_id,
            "result": result
        })

    async def send_error(self, task_id: str, error: str):
        await self.broadcast({
            "type": "error",
            "task_id": task_id,
            "error": error
        })

    async def handle_message(self, websocket: WebSocket, data: dict):
        """Handle incoming WebSocket messages"""
        msg_type = data.get("type")
        
        if msg_type == "subscribe":
            task_id = data.get("task_id")
            if task_id:
                if task_id not in self.task_subscriptions:
                    self.task_subscriptions[task_id] = []
                if websocket not in self.task_subscriptions[task_id]:
                    self.task_subscriptions[task_id].append(websocket)
                await self.send_message(websocket, {
                    "type": "subscribed",
                    "task_id": task_id
                })
        
        elif msg_type == "unsubscribe":
            task_id = data.get("task_id")
            if task_id and task_id in self.task_subscriptions:
                if websocket in self.task_subscriptions[task_id]:
                    self.task_subscriptions[task_id].remove(websocket)
        
        elif msg_type == "ping":
            await self.send_message(websocket, {"type": "pong"})
