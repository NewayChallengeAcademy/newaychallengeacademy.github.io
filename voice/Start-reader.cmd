@echo off
setlocal
cd /d "%~dp0"
set "VENV=%LOCALAPPDATA%\NewayReader"
if exist "%VENV%\ready-011" if exist "%VENV%\Scripts\python.exe" goto start
echo This installs Qwen3-TTS and PyTorch in your local NewayReader folder.
echo The model and software need several GB of disk space and internet.
choice /M "Install the local reader and start it"
if errorlevel 2 exit /b 0
py -3.12 -m venv "%VENV%" || goto error
"%VENV%\Scripts\python.exe" -m pip install -r requirements.txt || goto error
echo Installed>"%VENV%\ready-011"
:start
"%VENV%\Scripts\python.exe" reader.py || goto error
exit /b 0
:error
echo The local reader could not start. Check Python 3.12, disk space and your connection.
echo Open Setup.txt for help. You can also select Kokoro in the website menu.
pause
exit /b 1
