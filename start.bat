@echo off
echo ===================================================
echo Starting ClaimSense AI (Full Stack Application)
echo ===================================================

echo [1/2] Starting Python FastAPI Backend on port 8000...
start "ClaimSense AI - Backend (Port 8000)" cmd /k "python backend/run.py"

echo [2/2] Starting Next.js Web Frontend on port 3000...
start "ClaimSense AI - Frontend (Port 3000)" cmd /k "npm run start"

echo.
echo ===================================================
echo Applications launched!
echo Web Application: http://localhost:3000
echo Backend API Docs: http://localhost:8000/docs
echo ===================================================
