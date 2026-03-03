// Skill 类型定义
export interface Skill {
  id: string
  name: string
  description: string
  path: string
  author?: string
  version?: string
  tags?: string[]
}

// Skill 市场项
export interface MarketSkill {
  id: string
  name: string
  description: string
  author: string
  stars: number
  downloads: number
  tags: string[]
  repoUrl: string
  installed?: boolean
}

// AI Agent 类型
export type AgentType = 'claude-code' | 'codex' | 'opencode'

// Agent 配置
export interface AgentConfig {
  type: AgentType
  name: string
  icon: string
  globalPath: string
  projectPath: string
}

// 项目配置
export interface ProjectConfig {
  id: string
  name: string
  path: string
  agentType: AgentType
  skills: Skill[]
}

// 应用状态
// 应用状态
export interface AppState {
  // 当前选中的 Agent
  selectedAgent: AgentType
  setSelectedAgent: (agent: AgentType) => void
  
  // 当前选中的项目目录
  currentProjectPath: string
  setCurrentProjectPath: (path: string) => void
  
  // 项目中的 Skills
  projectSkills: Skill[]
  setProjectSkills: (skills: Skill[]) => void
  
  // 全局 Skills
  globalSkills: Skill[]
  setGlobalSkills: (skills: Skill[]) => void
  
  // 本地库中的 Skills
  localOfficialSkills: Skill[]
  localCustomSkills: Skill[]
  setLocalSkills: (official: Skill[], custom: Skill[]) => void
  
  // 市场 Skills
  marketSkills: MarketSkill[]
  setMarketSkills: (skills: MarketSkill[]) => void
  
  // 搜索关键词
  searchKeyword: string
  setSearchKeyword: (keyword: string) => void
  
  // 加载状态
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  
  // 错误信息
  error: string | null
  setError: (error: string | null) => void
  
  // 本地库路径配置
  localLibraryPath: string
  setLocalLibraryPath: (path: string) => void
  effectiveLocalLibraryPath: string
  setEffectiveLocalLibraryPath: (path: string) => void
  // Actions
  scanProjectSkills: () => Promise<void>
  scanGlobalSkills: () => Promise<void>
  scanLocalSkills: () => Promise<void>
  addSkill: (skillPath: string, useSymlink?: boolean) => Promise<boolean>
  addSkillToGlobal: (skillPath: string) => Promise<boolean>
  backupSkillToLocal: (skillPath: string, target: 'official' | 'custom') => Promise<boolean>
  removeSkill: (skillName: string) => Promise<boolean>
  searchMarketSkills: (keyword: string, page?: number) => Promise<void>
  fetchTrendingSkills: () => Promise<void>
  downloadSkill: (skillId: string, targetPath: string) => Promise<boolean>
  loadConfig: () => Promise<void>
  saveConfig: (data: { agentType?: string; projectPath?: string }) => Promise<void>
}
