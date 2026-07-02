@echo off
cd /d %~dp0

echo 正在启动 Content Risk Guard...
echo 当前目录：%cd%
echo 固定访问地址：http://localhost:3003
echo.

if not exist package.json (
  echo 请把 start-dev.bat 放在项目根目录。
  pause
  exit /b 1
)

echo 正在检查 3003 端口占用...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr /R /C:":3003 .*LISTENING"') do (
  echo 正在关闭占用 3003 端口的进程 PID: %%a
  taskkill /F /PID %%a
)
echo 端口检查完成。
echo.

if exist .next (
  echo 正在清理 .next 缓存...
  rmdir /s /q .next
  echo .next 缓存已清理。
  echo.
)

if not exist node_modules (
  echo 未发现 node_modules，正在安装依赖...
  npm.cmd install
  if errorlevel 1 (
    echo 依赖安装失败，请查看上方错误信息。
    pause
    exit /b 1
  )
  echo.
)

echo 正在启动开发服务器...
echo 浏览器将在 5 秒后打开：http://localhost:3003
start "" /min cmd /c "timeout /t 5 /nobreak >nul & start "" "http://localhost:3003""

npm.cmd run dev

echo.
echo 开发服务器已停止，或启动过程中出现错误。
echo 请查看上方 CMD 输出。
pause
