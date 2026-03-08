#!/bin/bash
# Simple startup script for FastAPI backend

echo "🚀 Starting AI Interview System Backend..."
echo ""

# Check if Python is installed
if ! command -v python &> /dev/null; then
    echo "❌ Python is not installed. Please install Python 3.8+"
    exit 1
fi

echo "✓ Python found"

# Check if venv exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python -m venv venv
fi

# Activate venv
if [ -f "venv/Scripts/activate" ]; then
    source venv/Scripts/activate  # Windows PowerShell
elif [ -f "venv/bin/activate" ]; then
    source venv/bin/activate  # macOS/Linux
fi

echo "✓ Virtual environment activated"

# Install dependencies
echo "📥 Installing dependencies..."
pip install -q -r requirements.txt

echo "✓ Dependencies installed"
echo ""
echo "🔌 MongoDB should be running on localhost:27017"
echo "   If not, start MongoDB before continuing."
echo ""
echo "🌐 Starting FastAPI server on http://0.0.0.0:8000"
echo "📚 API Docs available at http://localhost:8000/docs"
echo ""

# Run the app
python main.py
