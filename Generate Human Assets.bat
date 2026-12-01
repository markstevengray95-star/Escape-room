@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0blender\generate-windows.ps1" -Script generate_humans.py
if errorlevel 1 (
 echo Human character generation failed. Read the error above.
) else (
 python blender\verify_assets.py --humans
 echo Commit public\models\humans in GitHub Desktop after verification.
)
pause
