@echo off
echo Starting Manga Translator Pro Development Servers...
echo.

REM Start Backend
echo [1/2] Starting Backend (FastAPI)...  
start cmd /k "cd backend && .\\venv\\Scripts\\python.exe main.py"

timeout /t 3

REM Start Frontend
echo [2/2] Starting Frontend (Next.js)...
start cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo Development servers are starting!
echo Backend:  http://localhost:8001
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to exit this window...
pause >nul
