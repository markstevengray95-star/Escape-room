@echo off
setlocal
cd /d "%~dp0.."
set "BLENDER="
where blender.exe >nul 2>nul && set "BLENDER=blender.exe"
if not defined BLENDER for /f "delims=" %%D in ('dir /b /ad /o-n "%ProgramFiles%\Blender Foundation\Blender *" 2^>nul') do if not defined BLENDER if exist "%ProgramFiles%\Blender Foundation\%%D\blender.exe" set "BLENDER=%ProgramFiles%\Blender Foundation\%%D\blender.exe"
if not defined BLENDER (
  echo Blender not found. Install Blender 4.x or add blender.exe to PATH.
  pause
  exit /b 1
)
"%BLENDER%" -b -t 2 --python-exit-code 1 --python blender/generate_engineering_apparatus.py
if errorlevel 1 (
  echo Blender export failed.
  pause
  exit /b 1
)
echo Engineering GLBs created in public\models\engineering-apparatus.
echo Commit the generated files in GitHub Desktop and push.
pause
