@echo off
cd /d %~dp0

echo 正在清理 Content Risk Guard 本地开发环境...
echo 当前目录：%cd%
echo.

if not exist package.json (
  echo 请把 clean-dev.bat 放在项目根目录。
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
  echo 正在删除 .next 缓存...
  rmdir /s /q .next
  echo .next 缓存已删除。
) else (
  echo 未发现 .next 缓存。
)

echo.
echo 清理完成，请重新双击 start-dev.bat。
pause
