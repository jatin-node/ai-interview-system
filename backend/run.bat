@echo off
REM Windows startup script for FastAPI backend

echo.
echo 🚀 Starting AI Interview System Backend...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8+
    pause
    exit /b 1
)

echo ✓ Python found

REM Check if venv exists
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

echo ✓ Virtual environment exists

REM Activate venv
call venv\Scripts\activate.bat

REM Install dependencies
echo 📥 Installing dependencies...
pip install -q -r requirements.txt

echo ✓ Dependencies installed
echo.
echo 🔌 MongoDB should be running on localhost:27017
echo    If not, start MongoDB before continuing.
echo.
echo 🌐 Starting FastAPI server on http://0.0.0.0:8000
echo 📚 API Docs available at http://localhost:8000/docs
echo.

REM Run the app
python main.py

pause
