# Content Risk Guard 内容发布前风控助手

这是一个面向内容创作者、电商运营、短视频团队和企业市场人员的发布前内容风控自查工具。当前版本基于本地规则检测，不接入外部 API，不上传用户内容，不提供法律意见。

## 当前功能

1. 单条内容风险检测
2. 批量内容检测
3. 风险高亮
4. 本地规则改写建议
5. 逐条确认修改
6. 最终发布稿生成
7. 历史记录
8. 风控仪表盘
9. 内测申请表
10. 商业验证看板
11. HTML 报告导出
12. CSV 线索导出

## 本地启动

方式一：

双击 `start-dev.bat`

方式二：

在项目根目录打开 CMD：

```bat
npm install
npm run dev
```

然后打开：

```text
http://localhost:3003
```

当前项目固定使用 3003 端口，不要手动打开 `localhost:3000`，因为 3000 留给其他项目。

如果打不开、白屏、Internal Server Error、Cannot find module 或 `.next/server` 缓存文件缺失，请先双击 `clean-dev.bat`，再双击 `start-dev.bat`。

不要上传 `node_modules` 和 `.next`，它们已经在 `.gitignore` 中忽略。

## 部署到 Vercel

1. 先上传到 GitHub。
2. Vercel 导入 GitHub 仓库。
3. Framework 选择 Next.js。
4. Build Command 使用 `npm run build`。
5. Install Command 使用 `npm install`。
6. Output Directory 不需要手动填写。
7. 点击 Deploy。

## 数据说明

当前 MVP 版本的数据主要保存在用户浏览器 `localStorage` 中。

不同用户访问同一个网站时，数据不会互通。刷新页面数据仍在，但更换浏览器、清理缓存或更换设备后数据可能丢失。正式商业版可升级为账号系统和数据库。

## 合规声明

本工具仅用于内容发布前风险自查、表达优化和团队审核流程辅助，不构成法律意见，不代表平台最终审核结果，不保证内容一定通过平台审核。

## 不适用场景

1. 规避平台规则
2. 发布违法违规内容
3. 替代律师意见
4. 替代平台审核
5. 承诺内容通过平台审核

## 项目结构

`src/app`：页面路由

`src/components`：页面组件

`src/lib`：检测、改写、统计、存储逻辑

`src/types`：类型定义

## 上线前检查

```bat
npx.cmd tsc --noEmit
npm.cmd run build
```
