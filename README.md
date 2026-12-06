# 罐头小馆 · Guantou Lounge

基于 Dify API 与 Next.js 的角色聊天网站，支持三个聊天人设、逐字回复、聊天记录、全局钢琴音乐和沉浸式雨夜视频。

**[在线体验](https://guantou-lounge.vercel.app)**

**[GitHub 源码](https://github.com/1S3sF/guantou-lounge)** · **[下载源码 ZIP](https://github.com/1S3sF/guantou-lounge/archive/refs/heads/main.zip)**

![雨夜小馆场景](public/video/rain-window.jpg)

## 使用入口

直接访问在线体验即可聊天。此电脑桌面的“罐头小馆”入口以 Edge 独立窗口打开同一线上地址，需要联网，不需要启动本地服务。网页更新后在桌面窗口按 Ctrl+R 刷新即可。

音乐需点击右上角播放；顶部画面动效开关可暂停视频和角色动画。系统开启减少动态效果时使用静态画面。

## 三位聊天搭子

- **罐头**：嘴硬心软的猫掌柜，焦糖橙，陪你闲聊、吐槽。
- **存档点**：现实任务搭子，鼠尾草绿，陪你把事情拆成小步骤。
- **歪侦探**：生活脑洞侦探，灰紫，陪你探索纠结与有趣问题。

角色具有独立头像、首页文案、推荐话题和微动效。实际回答以 Dify 后台发布的人设提示词为准。

## 功能

- SSE 流式聊天、停止生成、复制回复、重新回答与失败重试。
- 对话按今天/更早分组，支持重命名、删除和恢复上次对话。
- 上翻阅读时暂停自动跟随，可以回到最新消息。
- 原创钢琴氛围音乐《留灯》，跨角色/对话持续播放，支持音量记忆。
- 雨夜小馆原创循环视频、暖光微粒、角色点击招呼、场景及消息入场；可关闭画面动效。
- 桌面和手机布局，支持系统减少动态效果设置。

## 本地运行

需要 Node.js 20 或更新版本。

```bash
npm ci --ignore-scripts
```

复制 `.env.example` 为 `.env.local`，填写自己的 Dify 应用配置：

```dotenv
DIFY_API_URL=https://api.dify.ai/v1
DIFY_API_KEY=your-dify-app-api-key
```

密钥只在服务端使用，不添加 NEXT_PUBLIC 前缀，不提交 `.env.local`。

```bash
npm run dev
```

浏览器打开 http://localhost:3000 。生产运行：

```bash
npm run typecheck:lounge
npm run build
npm run start -- -H 127.0.0.1 -p 3017
```

Windows 用户构建后也可双击 `启动小馆.cmd`。

## 部署到 Vercel

导入自己的仓库，配置服务端环境变量 DIFY_API_URL 和 DIFY_API_KEY 后部署。项目已包含 vercel.json 与 .vercelignore；未使用的模板 API、本地环境文件、日志和测试截图不发布。

部署说明见 [DEPLOY.md](DEPLOY.md)，详细交互说明见 [README.local.md](README.local.md)。

## 数据与音乐

消息会发送到你配置的 Dify 及其模型服务。记录保存在当前浏览器，不同浏览器/域名不自动同步。删除对话只影响本地记录。

音乐由本项目合成，无外部采样。需要点击播放才能开启，整页刷新后需再次开启。生成脚本见 scripts/create_ambient.py，网页运行无需 Python。

## 来源与许可

基于 [Dify 官方 Conversation Web App Template](https://github.com/langgenius/webapp-conversation) 二次开发，保留上游源码和 MIT 许可。原仓库已归档。

本仓库提供网站源码，尚未提供 Android APK 或 Windows 安装包。代码许可见 [LICENSE](LICENSE)。
