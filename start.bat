@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo [%date% %time%] school-lunch 시작
node src/main.js

if errorlevel 1 (
  echo 오류로 종료됨. 아무 키나 누르면 창이 닫힙니다.
  pause >nul
)
