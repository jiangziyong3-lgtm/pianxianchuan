@echo off
chcp 65001 >nul
title 谝闲传 — 陕西方言聊天

echo.
echo   ══════════════════════════════
echo      📻 谝闲传  启动中...
echo   ══════════════════════════════
echo.

cd /d "%~dp0backend"

echo [1/2] 启动后端服务 (端口 3000)...
start "老李后端" cmd /c "node server.js && pause"

timeout /t 2 /nobreak >nul

echo [2/2] 打开前端页面...
start "" "%~dp0frontend\index.html"

echo.
echo   后端跑起来以后，在页面里填上 API Key 就能谝咧！
echo.
echo   关掉那个"老李后端"窗口奏是停服务。
echo.

timeout /t 3 /nobreak >nul
