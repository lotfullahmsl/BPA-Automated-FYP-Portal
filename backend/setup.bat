@echo off
echo ========================================
echo FYP Management System - Backend Setup
echo ========================================
echo.

echo Step 1: Creating virtual environment...
python -m venv venv
echo ✓ Virtual environment created
echo.

echo Step 2: Activating virtual environment...
call venv\Scripts\activate
echo ✓ Virtual environment activated
echo.

echo Step 3: Installing dependencies...
pip install -r requirements.txt
echo ✓ Dependencies installed
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Configure MySQL database (already set in .env)
echo 2. Run: python init_db.py (to create tables)
echo 3. Run: python app.py (to start server)
echo.
echo Virtual environment is activated.
echo To deactivate, type: deactivate
echo.
pause
