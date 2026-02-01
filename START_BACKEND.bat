@echo off
title Petrino Order - Backend Server
echo ================================
echo   PETRINO ORDER - BACKEND
echo ================================
echo.
echo Εκκινηση Backend Server...
echo.

cd /d "%~dp0backend"

if not exist "venv" (
    echo Δημιουργια virtual environment...
    python -m venv venv
    call venv\Scripts\activate
    pip install -r requirements.txt
) else (
    call venv\Scripts\activate
)

echo.
echo Backend Server ξεκιναει στο http://localhost:8001
echo ΜΗΝ ΚΛΕΙΣΕΤΕ ΑΥΤΟ ΤΟ ΠΑΡΑΘΥΡΟ!
echo.

python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload

pause