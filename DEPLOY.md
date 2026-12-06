# Vercel 部署

使用根目录的 vercel.json；构建先检查实际运行的聊天代码类型，再执行 Next.js 生产构建。聊天路由使用 Node.js，最长运行 120 秒，支持 SSE。

服务端环境变量：DIFY_API_URL=https://api.dify.ai/v1 和 DIFY_API_KEY。通过 Vercel 环境变量管理写入，不把 .env.local 上传为源码，不使用 NEXT_PUBLIC 密钥。

.vercelignore 排除本地环境文件、日志、测试产物和模板中未使用的会话管理/文件上传 API。公网仅发布当前网页实际使用的聊天 API。适配器只向 Dify 转发声明的 query、user、conversation_id 参数。

首次部署使用 Vercel CLI 登录、链接项目、设置服务端环境变量，再执行生产部署。源码公开仓库为 https://github.com/1S3sF/guantou-lounge ，上游官方仓库仅保留为来源，不推送。

部署后验证首页、音乐资源、真实聊天 SSE、连续对话和无登录访问。音乐需由访客点击播放；聊天记录仍各自保存在访问者浏览器中，本机记录不会自动迁移至公网域名。

## 生产入口与发布查询

- 公开地址：https://guantou-lounge.vercel.app
- 项目：kopi20/guantou-lounge
- 生产状态通过 Vercel CLI inspect 固定域名查询；正式部署必须达到 READY 并更新该生产别名。
- 已验证：无登录首页 200、音乐 MP3 200；真实 SSE 身份回复与连续对话通过；音乐在切换角色后继续播放；未使用的 API 与 .env.local 均 404。
- 后续更新从本目录使用 Vercel CLI 发布，不需要连接原始模板的 GitHub 仓库。

GitHub 主分支是源码版本，Vercel 固定域名是当前生产版本；此电脑的桌面入口指向同一固定域名。修改源码后需先验证、提交并推送，再发起 Vercel 生产部署。不要把已推送源码误当作已经上线。

雨夜场景版本已上线：公网视频与海报200，浏览器确认静音循环播放（12秒/1280×720/30fps）；真实身份回复、上下文记忆和全局音乐跨角色继续播放通过。
