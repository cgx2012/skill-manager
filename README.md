# Skill Manager

> AI Agent Skills 统一管理工具 - 本地 Web 服务版

[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/cgx/skill-manager)
[![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-green)](https://github.com)
[![Tech](https://img.shields.io/badge/tech-React%20%2B%20TypeScript%20%2B%20Express-purple)](https://github.com)
[![License](https://img.shields.io/badge/license-MIT-yellow)](https://github.com/cgx/skill-manager/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/cgx/skill-manager)](https://github.com/cgx/skill-manager/stargazers)

## 📖 介绍

Skill Manager 是一款用于管理多个 AI 编码助手 Skills 的 Web 应用程序，支持 Claude Code、Codex、OpenCode 等主流 AI Agent。

通过浏览器访问本地服务，你可以：
- 管理项目中的 Skills
- 构建个人本地的 Skill 库
- 发现和下载社区的优质 Skills

## ✨ 核心功能

### 🎯 项目 Skills 管理
- 支持选择不同的 AI Agent 类型
- 扫描指定项目目录下的 Skills
- **同时显示项目中的 Skills 和全局 Skills**
- 显示 Skills 名称和描述
- 一键移除不需要的 Skills
- 支持软链接同步

### 📚 本地 Skill 库
- 独立的本地 Skill 存储目录
- 扫描并查看全局 Skills
- 支持在 Finder 中打开 Skill 目录

### 🛒 Skill 市场
- 从 GitHub 搜索热门 Skills
- 智能搜索功能
- 推荐排行（Stars、下载量）
- 一键下载到本地库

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

- Node.js 18+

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
- 前端：http://localhost:5173
- 后端 API：http://localhost:3001

### 构建

```bash
# 构建前端和后端
npm run build

# 或仅构建前端
npm run build:client
```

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
├── public/              # 静态资源
├── package.json
├── vite.config.ts       # Vite 配置
└── tsconfig.json
```

## API 端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/health` | GET | 健康检查 |
| `/api/skills/scan` | GET | 扫描项目 Skills |
| `/api/skills/global` | GET | 扫描全局 Skills |
| `/api/skills/add` | POST | 添加 Skill |
| `/api/skills/remove` | DELETE | 移除 Skill |
| `/api/market/search` | GET | 搜索市场 Skills |
| `/api/market/trending` | GET | 获取热门 Skills |
| `/api/market/skill/:id` | GET | 获取 Skill 详情 |
| `/api/config` | GET/POST | 获取/保存用户配置 |
| `/api/dialog/folder` | POST | 打开文件夹选择对话框 |
| `/api/dialog/open` | POST | 在文件管理器中打开目录 |

## 🔧 开发规范

详见 [AGENTS.md](AGENTS.md)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
