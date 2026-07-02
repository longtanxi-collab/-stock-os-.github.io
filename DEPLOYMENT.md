# Content Risk Guard 部署上线说明

本项目是一个 Next.js + TypeScript + Tailwind CSS 项目，适合部署到 Vercel。当前版本使用 localStorage 模拟账号、套餐、历史记录和线索数据，不接入真实支付、真实数据库、真实短信或外部 AI API。

## 本地启动方式

推荐 Windows 本地启动：

```bat
start-dev.bat
```

当前项目固定本地开发地址：

```text
http://localhost:3003
```

也可以在项目根目录手动执行：

```bat
npm.cmd install
npm.cmd run dev
```

如果本地打不开、白屏或出现 Internal Server Error，可以先清理缓存和端口：

```bat
clean-dev.bat
start-dev.bat
```

如果提示端口占用，请确认是否有其他项目或旧的 Node 进程占用了端口。当前项目固定使用 3003，不建议手动打开 `localhost:3000`。

## GitHub 上传方式

首次上传到 GitHub 可参考：

```bat
git init
git add .
git commit -m "prepare content risk guard deployment"
git branch -M main
git remote add origin 你的GitHub仓库地址
git push -u origin main
```

上传前请确认 `.gitignore` 已生效。不要上传本地依赖、构建缓存、运行日志和本机临时目录。

## 可以上传的主要文件

- `src/`
- `public/`（如果存在）
- `package.json`
- `package-lock.json`
- `next.config.ts`
- `tsconfig.json`
- `tailwind.config.ts`
- `postcss.config.js`
- `.gitignore`
- `README.md`
- `README_启动说明.txt`
- `DEPLOYMENT.md`
- `start-dev.bat`
- `clean-dev.bat`

## 不要上传的文件和目录

- `node_modules/`
- `.next/`
- `.agents/`
- `.vercel/`
- `dev-server.log`
- `dev-server.err.log`
- `*.log`
- `.env`
- `.env.local`
- `tsconfig.tsbuildinfo`

## Vercel 部署方式

1. 将项目上传到 GitHub。
2. 登录 Vercel。
3. 点击 Add New Project。
4. 选择并导入当前 GitHub 仓库。
5. Framework Preset 选择 Next.js。
6. Install Command 使用默认值或 `npm install`。
7. Build Command 使用默认值或 `npm run build`。
8. Output Directory 不需要手动填写。
9. 点击 Deploy。

Vercel 会根据 `package.json` 自动安装依赖并执行构建。不要把 `node_modules/` 或 `.next/` 提交到 GitHub。

## 上线后需要检查的页面

- `/`
- `/check`
- `/batch`
- `/dashboard`
- `/pricing`
- `/waitlist`
- `/leads`
- `/login`
- `/rules`
- `/history`
- `/about`

## 常见问题

### 为什么不能直接双击 index.html？

本项目是 Next.js 应用，不是纯静态 HTML 项目。本地预览需要先启动开发服务器。

### 为什么 localhost 打不开？

可能原因：

- 开发服务器没有启动。
- CMD 窗口被关闭。
- 端口被其他项目占用。
- `.next` 缓存损坏。

处理方式：

```bat
clean-dev.bat
start-dev.bat
```

然后打开：

```text
http://localhost:3003
```

### 为什么不要上传 node_modules？

`node_modules/` 是本地依赖目录，体积大，不适合提交。Vercel 会根据 `package.json` 和 `package-lock.json` 自动安装依赖。

### 为什么不要上传 .next？

`.next/` 是本地构建缓存和构建产物，不应提交。Vercel 部署时会重新构建。

### localStorage 数据会上云吗？

不会。当前 MVP 版本的数据保存在用户自己的浏览器 localStorage 中。正式 SaaS 版本如需跨设备同步，需要后续接入账号系统和数据库。
