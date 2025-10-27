@echo off
echo 🚀 AirSentinel Location API Server
echo ================================
echo.
echo 📍 Starting Python backend server...
echo 🌐 Server will be available at: http://localhost:5000
echo.
echo 💡 To stop the server, press Ctrl+C
echo.

cd /d "%~dp0"
python start_server.py

pause