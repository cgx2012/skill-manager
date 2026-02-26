# Skill Manager - 项目规范文档

## 1. 项目概述

### 项目名称
**Skill Manager** - AI Agent Skills 统一管理工具

### 项目类型
本地 Web 服务应用程序

### 核心功能摘要
一款用于管理多个 AI 编码助手（Claude Code、Codex、OpenCode）Skills 的本地 Web 应用，提供统一管理、智能同步和市场浏览功能。用户通过浏览器访问本地服务完成所有操作。

### 目标用户
- 使用多个 AI 编码助手的开发者
- 需要在不同项目间管理 Skills 的团队
- 希望发现和使用社区 Skills 的用户

---

## 2. UI/UX 规范

### 2.1 布局结构

#### 窗口模型
- **浏览器访问**: 通过 http://localhost:5173 访问
- **服务端口**: 前端 5173，后端 3001

#### 主要布局区域
```
┌────────────────────────────────────────────────────────────┐
│  标题栏 (Title Bar)                                       │
├──────────┬───────────────────────────────────────────────┤
│          │                                                │
│  侧边栏   │           主内容区域                          │
│  (240px) │                                                │
│          │                                                │
│  - 项目   │                                                │
│  - 本地库 │                                                │
│  - 市场   │                                                │
│          │                                                │
├──────────┴───────────────────────────────────────────────┤
│  状态栏 (Status Bar)                                      │
└────────────────────────────────────────────────────────────┘
```

### 2.2 视觉设计

#### 配色方案
| 用途 | 颜色 | Hex |
|------|------|-----|
| 主色 | 深蓝 | #1E40AF |
| 主色浅 | 浅蓝 | #3B82F6 |
| 强调色 | 紫色 | #7C3AED |
| 背景色 | 深灰 | #0F172A |
| 卡片背景 | 灰 | #1E293B |
| 文字主色 | 白 | #F8FAFC |
| 文字次色 | 灰 | #94A3B8 |
| 边框色 | 灰 | #334155 |
| 成功色 | 绿 | #10B981 |
| 警告色 | 黄 | #F59E0B |
| 错误色 | 红 | #EF4444 |

#### 字体
- 主字体: Inter, -apple-system, system-ui, sans-serif
- 代码字体: JetBrains Mono, Consolas, monospace
- 标题: 24px / 20px / 16px (h1/h2/h3)
- 正文: 14px
- 小字: 12px

#### 间距系统
- 基础单位: 4px
- 常用间距: 8px, 12px, 16px, 24px, 32px
- 卡片内边距: 16px
- 列表项间距: 8px

#### 视觉效果
- 圆角: 8px (卡片), 6px (按钮), 4px (输入框)
- 阴影: `0 4px 6px -1px rgba(0, 0, 0, 0.3)`
- 过渡: 150ms ease-in-out
- 悬停效果: 背景色变亮 10%

### 2.3 组件规范

#### 按钮
- 主按钮: 背景 #3B82F6, 文字白色, hover #2563EB
- 次按钮: 背景透明, 边框 #334155, hover 背景 #1E293B
- 危险按钮: 背景 #EF4444, hover #DC2626
- 禁用状态: opacity 0.5, cursor not-allowed

#### 输入框
- 背景: #0F172A
- 边框: 1px solid #334155
- focus: 边框 #3B82F6, box-shadow 0 0 0 2px rgba(59, 130, 246, 0.2)

#### 列表项
- 悬停: 背景 #1E293B
- 选中: 背景 #1E40AF, 左边框 3px #3B82F6

#### 标签 (Tag)
- 背景: rgba(59, 130, 246, 0.2)
- 文字: #60A5FA
- 圆角: 9999px (pill shape)

---

## 3. 功能规范

### 3.1 核心功能

#### 功能 1: 项目 Skills 管理

**功能描述**
- 选择 AI Agent 类型和项目目录
- 扫描并显示该项目已安装的 Skills
- 显示每个 Skill 的名称和描述
- 支持移除指定的 Skills

**用户流程**
1. 用户在侧边栏选择"项目"
2. 用户选择 AI Agent 类型 (下拉框)
3. 用户选择或输入项目目录 (文件夹选择器)
4. 系统自动扫描该目录下的 Skills
5. 显示 Skills 列表 (名称 + 描述)
6. 用户可点击移除按钮删除指定 Skill

**Skills 目录位置**
| Agent | 系统级 | 项目级 |
|-------|--------|--------|
| Claude Code | ~/.claude/skills/ | .claude/skills/ |
| Codex | ~/.codex/skills/ | .codex/skills/ |
| OpenCode | ~/.config/opencode/skills/ | .opencode/skills/ |

#### 功能 2: 本地 Skill 库管理

**功能描述**
- 独立的本地 Skill 存储目录
- 分为"官方 Skills"和"自定义 Skills"两个分区
- 支持批量选择 Skills
- 可将选中的 Skills 添加到指定项目或全局

**用户流程**
1. 用户在侧边栏选择"本地库"
2. 显示两个分区: 官方 Skills / 自定义 Skills
3. 用户勾选要添加的 Skills
4. 用户点击"添加到项目"或"添加到全局"
5. 选择目标项目目录或确认全局添加
6. 系统执行添加操作 (复制或创建软链接)

**本地库目录结构**
```
~/SkillManager/
├── official/           # 官方 Skills 备份
│   ├── skill-a/
│   │   └── SKILL.md
│   └── skill-b/
└── custom/            # 自定义 Skills
    └── my-skill/
        └── SKILL.md
```

#### 功能 3: Skill 市场浏览

**功能描述**
- 从 GitHub 搜索 Skills
- 提供搜索功能
- 显示推荐排行
- 支持将 Skills 下载到本地库

**用户流程**
1. 用户在侧边栏选择"市场"
2. 显示 Skills 列表 (可分页)
3. 用户可通过搜索框搜索
4. 显示排行信息
5. 用户点击"下载"按钮
6. 系统返回下载信息

**数据来源**
- GitHub API (搜索 topic:skill)

### 3.2 数据流设计

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   前端 UI   │────▶│  Express    │────▶│  文件系统   │
│   (React)   │◀────│   Backend   │◀────│  (Skills)   │
└─────────────┘     └──────────────┘     └─────────────┘
                          │
                          ▼
                   ┌──────────────┐
                   │  Skill API   │
                   │ (GitHub/HTTP)│
                   └──────────────┘
```

### 3.3 关键模块设计

#### 后端 API 模块

**Skills 路由** (`/api/skills`)
- `GET /api/skills/scan` - 扫描项目 Skills
- `GET /api/skills/global` - 扫描全局 Skills
- `POST /api/skills/add` - 添加 Skill 到项目
- `DELETE /api/skills/remove` - 移除 Skill
- `GET /api/skills/manifest` - 获取 Skill 清单

**市场路由** (`/api/market`)
- `GET /api/market/search` - 搜索 Skills
- `GET /api/market/trending` - 获取热门 Skills
- `GET /api/market/skill/:id` - 获取 Skill 详情
- `GET /api/market/category/:category` - 按分类获取
- `GET /api/market/local` - 获取本地库 Skills
- `POST /api/market/download` - 下载 Skill

---

## 4. 验收标准

### 4.1 功能验收

| 功能 | 验收条件 |
|------|----------|
| 项目 Skills 扫描 | 选择 Agent 和项目目录后，能正确显示该目录下的所有 Skills |
| Skills 移除 | 点击移除按钮后，Skill 从项目中移除 |
| 本地库管理 | Skills 正确保存到本地库，按官方/自定义分类 |
| 批量添加 | 勾选多个 Skills 后，能批量添加到指定项目 |
| 市场搜索 | 输入关键词后，返回相关 Skills |
| 市场排行 | 显示 Skills 的评分或下载量排行 |

### 4.2 视觉验收

- [x] 整体配色符合深色主题规范
- [x] 侧边栏宽度 240px
- [x] 卡片圆角 8px
- [x] 按钮悬停有视觉反馈
- [x] 列表项悬停有视觉反馈
- [x] 输入框 focus 有边框高亮

### 4.3 技术验收

- [x] 服务能正常启动 (npm run dev)
- [x] 前端可通过 http://localhost:5173 访问
- [x] 后端 API 正常响应
- [x] 文件系统操作正常
- [x] HTTP 请求正常 (GitHub API)
- [x] 无控制台报错

---

## 5. 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 前端构建 | Vite 5.x |
| 后端框架 | Express 4.x |
| 样式 | Tailwind CSS 3.4 |
| 状态管理 | Zustand |
| 路由 | React Router v6 |
| HTTP 客户端 | Axios |

---

## 6. 项目结构

```
skill-manager/
├── src/
│   ├── client/          # 前端 React 代码
│   │   ├── api/         # API 服务层
│   │   ├── components/  # UI 组件
│   │   ├── pages/       # 页面组件
│   │   ├── stores/      # Zustand 状态管理
│   │   ├── types/       # TypeScript 类型
│   │   ├── constants/   # 常量配置
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── server/          # 后端 Express 服务
│       ├── routes/      # API 路由
│       │   ├── skills.ts
│       │   └── market.ts
│       └── index.ts     # 服务入口
├── public/              # 静态资源
├── package.json
├── vite.config.ts       # Vite 配置
├── tsconfig.json        # TypeScript 配置
├── tsconfig.server.json # 后端 TypeScript 配置
└── tailwind.config.js   # Tailwind 配置
```

---

## 7. 启动指南

### 开发模式

```bash
cd skill-manager
npm install
npm run dev
```

这会同时启动：
- 前端: http://localhost:5173
- 后端: http://localhost:3001

### 构建

```bash
# 构建前端
npm run build:client
```
