@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0blender\generate-windows.ps1" -Script generate_human_rig.py
if errorlevel 1 (
 echo Rig generation failed. Read the error above.
) else (
 python blender\verify_assets.py --human-rig
 if errorlevel 1 (
  echo Rig verification failed. Do not commit yet.
 ) else (
  echo Success. Commit public\models\human-rig in GitHub Desktop.
 )
)
pause
