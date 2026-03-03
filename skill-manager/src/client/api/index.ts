import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// Health check
export const healthCheck = () => api.get('/health')

// Skills APIs
export const scanProjectSkills = (agentType: string, projectPath: string) =>
  api.get('/skills/scan', { params: { agentType, projectPath } })

export const scanGlobalSkills = (agentType: string) =>
  api.get('/skills/global', { params: { agentType } })

// 扫描本地 Skills (data/skills 目录)
export const scanLocalSkills = () =>
  api.get('/skills/local')

export const addSkill = (data: { skillPath: string; projectPath: string; agentType: string; useSymlink?: boolean }) =>
  api.post('/skills/add', data)

// 添加 Skill 到全局目录
export const addSkillToGlobal = (data: { skillPath: string; agentType: string }) =>
  api.post('/skills/add-global', data)

// 备份 Skill 到本地库
export const backupSkillToLocal = (data: { skillPath: string; target: 'official' | 'custom' }) =>
  api.post('/skills/backup-to-local', data)

export const removeSkill = (data: { skillName: string; projectPath: string; agentType: string }) =>
  api.delete('/skills/remove', { data })

export const getSkillManifest = (path: string) =>
  api.get('/skills/manifest', { params: { path } })

// Market APIs
export const searchSkills = (q: string, page = 1, limit = 20) =>
  api.get('/market/search', { params: { q, page, limit } })

export const getTrendingSkills = () => api.get('/market/trending')

export const downloadSkill = (skillId: string, targetPath: string) =>
  api.post('/market/download', { skillId, targetPath })

export const getSkillDetails = (id: string) => api.get(`/market/skill/${id}`)

export const getSkillsByCategory = (category: string) =>
  api.get(`/market/category/${category}`)

// Config APIs
export const getConfig = () => api.get('/config')

export const saveConfig = (data: { agentType?: string; projectPath?: string; localLibraryPath?: string }) =>
  api.post('/config', data)

// 迁移本地库路径
export const migrateLocalLibrary = (newPath: string) =>
  api.post('/config/migrate-local-library', { newPath })

// 保存市场链接
export const saveMarketLink = (data: { name: string; url: string }) =>
  api.post('/config/market-links', data)

// 删除市场链接
export const deleteMarketLink = (id: string) =>
  api.delete(`/config/market-links/${id}`)

// Dialog APIs
export const getFolderDialog = () => api.post('/dialog/folder')

export const getDirectoryContents = (dirPath: string) =>
  api.get('/dialog/directory', { params: { path: dirPath } })

// 在文件管理器中打开目录
export const openInFinder = (dirPath: string) =>
  api.post('/dialog/open', { path: dirPath })


export default api
