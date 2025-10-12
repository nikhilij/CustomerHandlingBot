@echo off
echo ===== Customer Support Chatbot - Azure Deployment =====
echo This will deploy your Next.js application to Azure Static Web Apps
echo.
PowerShell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy.ps1"
pause