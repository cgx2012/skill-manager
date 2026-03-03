# Skill Manager

> AI Agent Skills 统一管理工具 - 本地 Web 服务版

[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/cgx/skill-manager)
[![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-green)](https://github.com)
[![Tech](https://img.shields.io/badge/tech-React%20%2B%20TypeScript%20%2B%20Express-purple)](https://github.com)
[![License](https://img.shields.io/badge/license-MIT-yellow)](https://github.com/cgx/skill-manager/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/cgx/skill-manager)](https://github.com/cgx/skill-manager/stargazers)

## 📖 介绍

Skill Manager 是一款用于管理多个 AI 编码助手 Skills 的 Web 应用程序，支持 **Claude Code**、**Codex**、**OpenCode**、**Cursor** 等主流 AI Agent。

通过浏览器访问本地服务，你可以：
- 🎯 管理项目中的 Skills（添加/移除）
- 📚 构建个人本地的 Skill 库
- 🛒 从 GitHub 和 [skills.sh](https://skills.sh) 发现和下载社区的优质 Skills（83,000+ Skills）
- 📂 在 Finder/文件管理器中快速打开 Skill 目录

## ✨ 核心功能

### 🎯 项目 Skills 管理
- 支持选择不同的 AI Agent 类型（Claude Code、Codex、OpenCode 等）
- 扫描指定项目目录下的 Skills
- **同时显示项目中的 Skills 和全局 Skills**
- 显示 Skills 名称和描述
- 一键移除不需要的 Skills
- 支持软链接同步到项目

### 📚 本地 Skill 库
- 独立的本地 Skill 存储目录（默认 `~/SkillManager`）
- **支持自定义本地库路径**，可迁移已有数据
- 扫描并查看官方和自定义 Skills
- 支持在 Finder 中打开 Skill 目录

### 🛒 Skill 市场
- **混合搜索**：同时搜索 GitHub 和 [skills.sh](https://skills.sh)（83,000+ Skills）
- **来源过滤**：可按来源筛选结果（GitHub / skills.sh）
- 智能推荐排行（Stars、下载量）
- 一键下载到本地库
- **官方市场入口**：快速访问 Skills.sh、Skills.lc、GitHub Topics 等
- **收藏功能**：保存常用的 Skill 市场链接

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 前端构建 | Vite 5.x |
| 后端框架 | Express 4.x |
| 样式 | Tailwind CSS 3.4 |
| 状态管理 | Zustand |
| 路由 | React Router v6 |

## 🚀 快速开始

### 前置要求

确保你的系统已安装：

- **Node.js 18+** （推荐使用 nvm 管理 Node 版本）
- **npm** 或 **pnpm** （包管理器）
- **Git** （用于克隆 Skills）

检查版本：
```bash
node -v  # 应 >= 18.0.0
npm -v
git --version
```

### 安装

```bash
# 克隆项目
git clone https://github.com/cgx/skill-manager.git
cd skill-manager

# 安装依赖
npm install
```

### 启动服务

```bash
# 同时启动前端和后端服务
npm run dev
```

服务启动后：
- **前端**：http://localhost:5173
- **后端 API**：http://localhost:3001

在浏览器中访问 http://localhost:5173 即可使用。

### 构建生产版本

```bash
# 构建前端和后端
npm run build

# 或仅构建前端
npm run build:client
```

构建产物输出到 `dist/` 目录。

## 📁 项目结构

```
skill-manager/
├── src/
│   ├── client/          # 前端 React 代码
│   │   ├── api/         # API 服务层
│   │   ├── components/  # UI 组件
│   │   ├── pages/       # 页面组件
│   │   ├── stores/      # Zustand 状态管理
│   │   ├── types/       # TypeScript 类型
│   │   └── constants/   # 常量配置
│   └── server/          # 后端 Express 服务
│       └── routes/      # API 路由
├── data/                # 运行数据目录
│   ├── config.json     # 用户配置
│   └── skills/         # 默认 Skills 存储（如未自定义）
├── public/              # 静态资源
├── openspec/            # OpenSpec 需求文档
│   ├── changes/        # 变更记录
│   └── specs/          # 需求规格
├── package.json
├── vite.config.ts       # Vite 配置
└── tsconfig.json
```

## 📚 使用指南

### 1. 配置项目路径

1. 访问 **项目页面**
2. 选择 AI Agent 类型（Claude Code、Codex、OpenCode 等）
3. 选择项目目录
4. 自动扫描项目中的 Skills

### 2. 管理本地 Skill 库

1. 访问 **本地库页面**
2. 查看已下载的 Skills
3. **自定义路径**：点击"本地库目录"可修改存储位置
4. 在 Finder 中打开 Skill 目录查看文件

### 3.  discovery Skills

1. 访问 **市场页面**
2. 在搜索框输入关键词（自动搜索 GitHub 和 skills.sh）
3. 使用来源过滤筛选结果
4. 点击下载按钮保存到本地库
5. 访问 **官方市场入口** 快速跳转到外部市场
6. **收藏市场链接**：添加常用的 Skill 市场 URL

### 4. 添加 Skill 到项目

1. 在本地库或市场页面找到 Skill
2. 点击"添加到"按钮
3. 选择"添加到项目"或"添加到全局"
4. 在项目页面的 Skills 列表中查看

## 🔌 API 端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/health` | GET | 健康检查 |
| `/api/skills/scan` | GET | 扫描项目 Skills |
| `/api/skills/global` | GET | 扫描全局 Skills |
| `/api/skills/local` | GET | 扫描本地库 Skills |
| `/api/skills/add` | POST | 添加 Skill |
| `/api/skills/remove` | DELETE | 移除 Skill |
| `/api/market/search` | GET | 搜索 GitHub Skills |
| `/api/market/search/skills-sh` | GET | 搜索 skills.sh Skills |
| `/api/market/trending` | GET | 获取热门 Skills |
| `/api/market/skill/:id` | GET | 获取 Skill 详情 |
| `/api/market/download` | POST | 下载 Skill 到本地库 |
| `/api/config` | GET/POST | 获取/保存用户配置 |
| `/api/config/migrate-local-library` | POST | 迁移本地库路径 |
| `/api/config/market-links` | POST/DELETE | 管理市场链接收藏 |
| `/api/dialog/folder` | POST | 打开文件夹选择对话框 |
| `/api/dialog/open` | POST | 在文件管理器中打开目录 |

## 🔧 开发规范

详见 [AGENTS.md](AGENTS.md)

### 使用 OpenSpec 管理变更

本项目使用 OpenSpec 进行需求管理和实现跟踪：

```bash
# 创建新变更
openspec new change "feature-name"

# 查看变更状态
openspec status --change "feature-name"

# 开始实现
/opsx-apply feature-name

# 归档完成的变化
/opsx-archive feature-name
```

## ⚠️ 注意事项

1. **权限问题**：确保对项目目录有读写权限
2. **Skills 来源**：下载的 Skills 来自 GitHub，请自行评估安全性
3. **数据备份**：建议定期备份 `data/config.json` 和本地库目录
4. **网络要求**：搜索和下载 Skills 需要访问 GitHub 和 skills.sh

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 贡献流程

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交变更 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

MIT License

## 🙏 致谢

- [skills.sh](https://skills.sh) - Vercel 官方 Skills 市场
- [skills.lc](https://skills.lc) - 社区 Skills 目录
- 所有 Skills 作者和贡献者
