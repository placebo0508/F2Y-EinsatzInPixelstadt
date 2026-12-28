@echo off
chcp 65001 >nul
title F2Y Level-Editor
cd /d "%~dp0"
python werkzeuge\editor-server.py
if errorlevel 1 pause
