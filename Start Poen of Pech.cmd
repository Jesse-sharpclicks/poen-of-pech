@echo off
title Poen of Pech
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Op deze computer ontbreekt Node.js. Installeer het via nodejs.org en probeer opnieuw.
  echo.
  pause
  exit /b 1
)
node server.mjs
pause
