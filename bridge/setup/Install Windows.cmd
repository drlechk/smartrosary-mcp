@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js 22+ required. https://nodejs.org/
) else (
  node.exe "%~dp0install.cjs"
)
pause
