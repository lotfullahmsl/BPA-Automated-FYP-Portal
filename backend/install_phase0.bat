@echo off
echo ========================================
echo Installing Phase 0 Dependencies
echo ========================================
echo.
echo Installing core dependencies for Phase 0...
echo (Authentication and User Management)
echo.

pip install -r requirements_minimal.txt

echo.
echo ========================================
echo Phase 0 Dependencies Installed!
echo ========================================
echo.
echo You can now start implementing Phase 0:
echo 1. config.py
echo 2. models/user.py
echo 3. services/auth_service.py
echo 4. routes/auth_routes.py
echo 5. app.py
echo.
echo Other dependencies (email, reports, etc.) will be
echo installed when needed in later phases.
echo.
pause
