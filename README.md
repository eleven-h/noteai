# NoteAI - AI 驱动的智能笔记应用

<div align="center">

基于 Vue 3 + TypeScript 开发的现代化智能笔记应用，支持 AI 助手实时润色和扩展你的笔记内容。

[快速开始](#快速开始) | [功能特性](#功能特性) | [使用说明](./使用说明.md)

</div>

---

## ✨ 功能特性

### 📝 基础笔记功能
- ✅ 创建、编辑、删除笔记
- ✅ 全文搜索（标题、内容、标签）
- ✅ 标签管理（添加、删除）
- ✅ 收藏笔记
- ✅ 本地持久化存储
- ✅ 自动保存（防抖）

### 🤖 AI 助手功能
- ✅ **扩展** - 添加更多细节和相关信息
- ✅ **重写** - 改进表达方式
- ✅ **总结** - 提取核心要点
- ✅ **润色** - 优化语言表达
- ✅ 流式响应（逐字显示）
- ✅ 支持选中文本或全文处理
- ✅ 接受/丢弃 AI 建议

### 🎨 用户体验
- ✅ 响应式设计（桌面端 + 移动端）
- ✅ 现代化 UI（Tailwind CSS）
- ✅ 实时预览
- ✅ 流畅交互

---

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 AI（可选）- 直接在设置界面配置即可。

创建 `.env.local` 文件：

```bash
# 智谱 AI（推荐，有免费额度）
VITE_AI_PROVIDER=zhipu
VITE_ZHIPU_API_KEY=你的API密钥
VITE_ZHIPU_MODEL=glm-4-flash
```

**获取 API Key：** https://open.bigmodel.cn

### 3. 启动应用

```bash
npm run dev
```

访问 http://localhost:3000

---

## 📖 详细文档

查看 [使用说明.md](./使用说明.md) 了解：
- 详细的 AI 配置指南
- 完整的功能说明
- 使用技巧
- 常见问题解答

---

## 🛠️ 技术栈

| 技术 | 说明 |
|------|------|
| **Vue 3** | 渐进式 JavaScript 框架 |
| **TypeScript** | 类型安全的 JavaScript 超集 |
| **Vite** | 下一代前端构建工具 |
| **Pinia** | Vue 官方推荐的状态管理库 |
| **Vue Router** | Vue.js 官方路由 |
| **Tailwind CSS** | 实用优先的 CSS 框架 |

### AI 服务支持

- ✅ 智谱 AI (GLM-4) - **推荐，有免费额度**
- ✅ OpenAI (GPT-3.5/GPT-4)
- ✅ DeepSeek - 性价比高
- ✅ 阿里云通义千问

---

## 📁 项目结构

```
noteai/
├── src/
│   ├── components/          # UI 组件
│   │   ├── AIModal.vue      # AI 悬浮框
│   │   └── NoteList.vue     # 笔记列表
│   ├── views/               # 页面视图
│   │   ├── HomeView.vue     # 首页
│   │   ├── NoteDetailView.vue  # 笔记详情
│   │   └── SettingsView.vue    # 设置
│   ├── stores/              # 状态管理
│   │   ├── noteStore.ts     # 笔记状态
│   │   └── configStore.ts   # 配置状态
│   ├── services/            # 业务服务
│   │   └── aiService.ts     # AI 服务
│   ├── types/               # TypeScript 类型
│   ├── utils/               # 工具函数
│   ├── router/              # 路由配置
│   └── styles/              # 全局样式
└── public/                  # 静态资源
```

---

## 💻 开发命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# TypeScript 类型检查
npm run type-check
```

---

## 📸 功能演示

### 基础笔记
- 创建、编辑、删除笔记
- 搜索和标签管理
- 收藏功能

### AI 助手
- 选中文本 → 点击「AI 处理」
- 选择操作类型（扩展/重写/总结/润色）
- 实时查看流式生成
- 接受或丢弃 AI 建议

---

## ❓ 常见问题

### AI 功能不可用？

1. 检查是否已配置 AI 服务
2. 确认 API Key 是否正确
3. 修改 `.env.local` 后需要重启服务器

详细问题解答请查看 [使用说明.md](./使用说明.md)

---

## 🔐 隐私说明

- API Key 存储在浏览器本地
- 笔记数据存储在 localStorage
- 不会上传到任何服务器
- 可随时清除配置和数据

---

## 🚀 部署

### Vercel 部署

```bash
npm i -g vercel
vercel --prod
```

### Netlify 部署

1. 连接 GitHub 仓库
2. 构建命令：`npm run build`
3. 发布目录：`dist`

### 自托管

```bash
npm run build
# 将 dist 目录部署到任何静态服务器
```

---

## 📄 许可证

MIT License

---

## 🙏 致谢

- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Tailwind CSS](https://tailwindcss.com/) - 实用优先的 CSS 框架
- [Vite](https://vitejs.dev/) - 下一代前端构建工具

---

<div align="center">

**⭐ 如果觉得这个项目对你有帮助，请给个 Star！**

</div>

