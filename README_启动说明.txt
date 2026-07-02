Content Risk Guard 启动说明

本项目是 Next.js 项目，不能直接双击 index.html 打开。

当前项目固定地址：
http://localhost:3003

平时启动方式：
双击 start-dev.bat

启动脚本会自动进入当前项目目录，关闭占用 3003 端口的进程，删除 .next 缓存，必要时安装依赖，并执行 npm.cmd run dev。

如果打不开、白屏、Internal Server Error、Cannot find module 或 .next/server 缓存文件缺失：
先双击 clean-dev.bat，再双击 start-dev.bat。

不要手动打开 localhost:3000，因为 3000 留给其他项目。

黑色 CMD 窗口不能关闭。关闭 CMD 窗口后，开发服务器也会停止，网站会无法访问。

不要上传 node_modules 和 .next，它们已经在 .gitignore 中忽略。
