import { create } from 'zustand'
import type { AgentType, Skill, MarketSkill, AppState } from '@/types'
import * as api from '@/api'

export const useAppStore = create<AppState>((set, get) => ({
  // 当前选中的 Agent
  selectedAgent: 'claude-code',
  setSelectedAgent: (agent: AgentType) => {
    set({ selectedAgent: agent })
    // 自动保存配置
    get().saveConfig({ agentType: agent })
  },
  
  // 当前选中的项目目录
  currentProjectPath: '',
  setCurrentProjectPath: (path: string) => {
    set({ currentProjectPath: path })
    // 自动保存配置
    get().saveConfig({ projectPath: path })
  },
  
  // 项目中的 Skills
  projectSkills: [],
  setProjectSkills: (skills: Skill[]) => set({ projectSkills: skills }),
  
  // 全局 Skills
  globalSkills: [],
  setGlobalSkills: (skills: Skill[]) => set({ globalSkills: skills }),
  
  // 本地库中的 Skills
  localOfficialSkills: [],
  localCustomSkills: [],
  setLocalSkills: (official: Skill[], custom: Skill[]) => 
    set({ localOfficialSkills: official, localCustomSkills: custom }),
  
  // 市场 Skills
  marketSkills: [],
  setMarketSkills: (skills: MarketSkill[]) => set({ marketSkills: skills }),
  
  // 搜索关键词
  searchKeyword: '',
  setSearchKeyword: (keyword: string) => set({ searchKeyword: keyword }),
  
  // 加载状态
  isLoading: false,
  setIsLoading: (loading: boolean) => set({ isLoading: loading }),
  
  // 错误信息
  error: null as string | null,
  setError: (error: string | null) => set({ error }),
  
  // 本地库路径配置
  localLibraryPath: '',
  setLocalLibraryPath: (path: string) => {
    set({ localLibraryPath: path })
    get().saveConfig({ localLibraryPath: path })
  },
  effectiveLocalLibraryPath: '',
  setEffectiveLocalLibraryPath: (path: string) => set({ effectiveLocalLibraryPath: path }),
  
  // Actions - 扫描项目 Skills
  scanProjectSkills: async () => {
    const { selectedAgent, currentProjectPath, setProjectSkills, setGlobalSkills, setIsLoading, setError } = get()
    
    if (!currentProjectPath) {
      setError('请选择项目目录')
      return
    }
    
    setIsLoading(true)
    setError(null)
    
    try {
      // 同时扫描项目 Skills 和全局 Skills
      const [projectResponse, globalResponse] = await Promise.all([
        api.scanProjectSkills(selectedAgent, currentProjectPath),
        api.scanGlobalSkills(selectedAgent)
      ])
      setProjectSkills(projectResponse.data)
      setGlobalSkills(globalResponse.data)
    } catch (error) {
      console.error('Scan skills error:', error)
      setError('扫描 Skills 失败')
      setProjectSkills([])
      setGlobalSkills([])
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 扫描全局 Skills
  scanGlobalSkills: async () => {
    const { selectedAgent, setGlobalSkills, setIsLoading, setError } = get()
    
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await api.scanGlobalSkills(selectedAgent)
      setGlobalSkills(response.data)
    } catch (error) {
      console.error('Scan global skills error:', error)
      setError('扫描全局 Skills 失败')
      setGlobalSkills([])
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 扫描本地 Skills
  scanLocalSkills: async () => {
    const { setLocalSkills, setIsLoading, setError } = get()
    
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await api.scanLocalSkills()
      setLocalSkills(response.data.official, response.data.custom)
    } catch (error) {
      console.error('Scan local skills error:', error)
      setError('扫描本地 Skills 失败')
      setLocalSkills([], [])
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 添加 Skill
  addSkill: async (skillPath: string, useSymlink = false) => {
    const { selectedAgent, currentProjectPath, setIsLoading, setError, scanProjectSkills } = get()
    
    if (!currentProjectPath) {
      setError('请选择项目目录')
      return false
    }
    
    setIsLoading(true)
    setError(null)
    
    try {
      await api.addSkill({
        skillPath,
        projectPath: currentProjectPath,
        agentType: selectedAgent,
        useSymlink
      })
      // 添加成功后重新扫描
      await scanProjectSkills()
      return true
    } catch (error) {
      console.error('Add skill error:', error)
      setError('添加 Skill 失败')
      return false
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 添加 Skill 到全局
  addSkillToGlobal: async (skillPath: string) => {
    const { selectedAgent, setIsLoading, setError, scanGlobalSkills } = get()
    
    setIsLoading(true)
    setError(null)
    
    try {
      await api.addSkillToGlobal({
        skillPath,
        agentType: selectedAgent
      })
      // 添加成功后重新扫描全局 Skills
      await scanGlobalSkills()
      return true
    } catch (error) {
      console.error('Add skill to global error:', error)
      setError('添加 Skill 到全局失败')
      return false
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 备份 Skill 到本地库
  backupSkillToLocal: async (skillPath: string, target: 'official' | 'custom') => {
    const { setIsLoading, setError, scanLocalSkills } = get()
    
    setIsLoading(true)
    setError(null)
    
    try {
      await api.backupSkillToLocal({
        skillPath,
        target
      })
      // 备份成功后重新扫描本地库
      await scanLocalSkills()
      return true
    } catch (error) {
      console.error('Backup skill to local error:', error)
      setError('备份 Skill 到本地库失败')
      return false
    } finally {
      setIsLoading(false)
    }
  },

  // Actions - 移除 Skill
  removeSkill: async (skillName: string) => {
    const { selectedAgent, currentProjectPath, setIsLoading, setError, scanProjectSkills } = get()
    
    if (!currentProjectPath) {
      setError('请选择项目目录目录')
      return false
    }
    
    setIsLoading(true)
    setError(null)
    
    try {
      await api.removeSkill({
        skillName,
        projectPath: currentProjectPath,
        agentType: selectedAgent
      })
      // 移除成功后重新扫描
      await scanProjectSkills()
      return true
    } catch (error) {
      console.error('Remove skill error:', error)
      setError('移除 Skill 失败')
      return false
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 搜索市场 Skills
  searchMarketSkills: async (keyword: string, page = 1) => {
    const { setMarketSkills, setIsLoading, setError } = get()
    
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await api.searchSkills(keyword, page)
      setMarketSkills(response.data.items)
    } catch (error) {
      console.error('Search market skills error:', error)
      setError('搜索市场 Skills 失败')
      setMarketSkills([])
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 获取热门 Skills
  fetchTrendingSkills: async () => {
    const { setMarketSkills, setIsLoading, setError } = get()
    
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await api.getTrendingSkills()
      setMarketSkills(response.data)
    } catch (error) {
      console.error('Fetch trending skills error:', error)
      setError('获取热门 Skills 失败')
      setMarketSkills([])
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 下载 Skill
  downloadSkill: async (skillId: string, targetPath: string) => {
    const { setIsLoading, setError } = get()
    
    setIsLoading(true)
    setError(null)
    
    try {
      await api.downloadSkill(skillId, targetPath)
      return true
    } catch (error) {
      console.error('Download skill error:', error)
      setError('下载 Skill 失败')
      return false
    } finally {
      setIsLoading(false)
    }
  },
  
  // Actions - 加载配置
  loadConfig: async () => {
    try {
      const response = await api.getConfig()
      const { agentType, projectPath, localLibraryPath, effectiveLocalLibraryPath } = response.data
      if (agentType) set({ selectedAgent: agentType })
      if (projectPath) set({ currentProjectPath: projectPath })
      if (localLibraryPath !== undefined) set({ localLibraryPath: localLibraryPath })
      if (effectiveLocalLibraryPath) set({ effectiveLocalLibraryPath: effectiveLocalLibraryPath })
    } catch (error) {
      console.error('Load config error:', error)
    }
  },
  
  // Actions - 保存配置
  saveConfig: async (data: { agentType?: string; projectPath?: string }) => {
    try {
      await api.saveConfig(data)
    } catch (error) {
      console.error('Save config error:', error)
    }
  }
}))
