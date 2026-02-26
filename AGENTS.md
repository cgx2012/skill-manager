# AGENTS.md - Skill Manager 开发规范

## 项目概述

**Skill Manager** - AI Agent Skills 统一管理工具

一款用于管理多个 AI 编码助手（Claude Code、Codex、OpenCode）Skills 的桌面应用程序。

## 技术栈

- **框架**: Electron 28+
- **前端**: React 18 + TypeScript
- **样式**: Tailwind CSS 3.4
- **状态管理**: Zustand 4.x
- **路由**: React Router v6
- **构建**: Vite 5.x

## 构建命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建前端
npm run build

# Electron 开发模式
npm run electron:dev
```

## 代码规范

### 1. TypeScript 规范

- 使用 TypeScript strict 模式
- 禁止使用 `any`，必须定义明确类型
- 接口命名使用 PascalCase
- 类型命名使用 PascalCase

```typescript
// ✅ 正确
interface Skill {
  id: string
  name: string
  description: string
}

// ❌ 错误
interface skill {
  id: any
  name: any
}
```

### 2. 组件规范

- 组件文件使用 PascalCase: `ProjectPage.tsx`
- 组件必须定义明确的 Props 类型
- 使用函数组件 + Hooks

```typescript
// ✅ 正确
interface ButtonProps {
  label: string
  onClick: () => void
  variant?: 'primary' | 'secondary'
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return <button>{label}</button>
}
```

### 3. 状态管理 (Zustand)

- 使用 Zustand 进行全局状态管理
- store 放在 `src/stores/` 目录
- 类型定义放在 `src/types/` 目录

```typescript
// src/stores/appStore.ts
import { create } from 'zustand'

interface AppState {
  count: number
  increment: () => void
}

export const useAppStore = create<AppState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}))
```

### 4. 样式规范 (Tailwind CSS)

- 使用 Tailwind CSS 类名
- 自定义颜色在 `tailwind.config.js` 中定义
- 组件样式优先使用 Tailwind，避免自定义 CSS

```tsx
// ✅ 正确
<div className="bg-background-card rounded-lg p-4">

// ❌ 错误
<div style={{ backgroundColor: '#1E293B', borderRadius: '8px', padding: '16px' }}">
```

### 5. 命名规范

| 类型 | 命名规则 | 示例 |
|------|----------|------|
| 组件 | PascalCase | `ProjectPage`, `Sidebar` |
| 函数 | camelCase | `scanProjectSkills`, `removeSkill` |
| 变量 | camelCase | `currentPath`, `selectedSkills` |
| 常量 | UPPER_SNAKE_CASE | `LOCAL_SKILL_PATH`, `API_ENDPOINTS` |
| 接口/类型 | PascalCase | `Skill`, `MarketSkill` |
| 文件 | kebab-case | `app-store.ts`, `project-page.tsx` |

### 6. 目录结构

```
src/
├── components/        # React 组件
│   ├── Sidebar.tsx
│   └── ...
├── pages/            # 页面组件
│   ├── ProjectPage.tsx
│   ├── LocalLibraryPage.tsx
│   └── MarketPage.tsx
├── stores/           # Zustand store
│   └── appStore.ts
├── types/            # TypeScript 类型
│   └── index.ts
├── constants/        # 常量配置
│   └── index.ts
├── App.tsx           # 根组件
├── main.tsx          # 入口文件
└── index.css        # 全局样式
```

### 7. 导入规范

- 使用绝对导入（配置了 path alias `@/`）
- 导入顺序：外部库 → 内部模块 → 类型

```typescript
// ✅ 正确
import { useState } from 'react'
import { FolderOpen } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import type { Skill } from '@/types'
import { AGENT_CONFIGS } from '@/constants'

// ❌ 错误
import { useAppStore } from './stores/appStore'
import { FolderOpen } from '../components/FolderOpen'
```

### 8. 错误处理

- 禁止使用空的 catch 块
- 必须处理异步操作的错误
- 使用 try-catch 包装可能失败的代码

```typescript
// ✅ 正确
try {
  await scanSkills()
} catch (error) {
  console.error('扫描失败:', error)
  alert('扫描失败，请重试')
}

// ❌ 错误
try {
  await scanSkills()
} catch (error) {
  // 什么都不做
}
```

### 9. ESLint 规则

项目使用以下规则：
- `noUnusedLocals`: 禁止未使用的局部变量
- `noUnusedParameters`: 禁止未使用的参数
- `noFallthroughCasesInSwitch`: switch 必须包含 default
- `strict`: 严格模式

### 10. Git 提交规范

```bash
# 功能提交
git commit -m "feat: 添加项目 Skills 扫描功能"

# 修复提交
git commit -m "fix: 修复 Skill 列表渲染问题"

# 文档提交
git commit -m "docs: 更新 README"
```

## AI Agent 使用指南

### OpenSpec 工作流

使用 OpenSpec 进行需求管理和实现跟踪：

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

**Artifact 说明：**
- `proposal.md`: 变更提案，说明为什么需要这个变更
- `design.md`: 技术设计方案
- `specs/`: 详细的需求规格
- `tasks.md`: 实现任务清单

**注意**: OpenSpec 位于项目根目录 `openspec/`

### 开发流程

1. **理解需求**: 先阅读 SPEC.md 和 AGENTS.md
2. **创建分支**: `git checkout -b feature/xxx`
3. **开发功能**: 遵循代码规范
4. **测试验证**: 确保功能正常
5. **提交代码**: 使用规范提交信息

### 常用操作

```bash
# 启动开发
npm run dev

# 构建测试
npm run build

# 添加依赖
npm install <package-name>
```

### 注意事项

- 修改代码前先阅读相关文件
- 遵循现有的代码风格
- 不要破坏现有功能
- 保持代码简洁清晰
