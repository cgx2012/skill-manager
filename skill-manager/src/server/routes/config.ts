import { Router } from 'express'
import * as fs from 'fs'
import * as path from 'path'

export const configRouter = Router()

// 获取 data 目录路径
function getDataDir(): string {
  return path.join(process.cwd(), 'data')
}

// 获取 config 文件路径
function getConfigPath(): string {
  return path.join(getDataDir(), 'config.json')
}

// 确保 data 目录存在
function ensureDataDir(): void {
  const dataDir = getDataDir()
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
  if (!fs.existsSync(path.join(dataDir, 'skills'))) {
    fs.mkdirSync(path.join(dataDir, 'skills', 'official'), { recursive: true })
    fs.mkdirSync(path.join(dataDir, 'skills', 'custom'), { recursive: true })
  }
}

// 默认配置
const defaultConfig = {
  agentType: 'claude-code',
  projectPath: '',
  localLibraryPath: '',
  savedMarketLinks: [] as Array<{ id: string; name: string; url: string; createdAt: string }>,
  updatedAt: ''
}

// 读取配置
function readConfig(): typeof defaultConfig {
  ensureDataDir()
  const configPath = getConfigPath()
  
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf-8')
      return { ...defaultConfig, ...JSON.parse(data) }
    }
  } catch (error) {
    console.error('Error reading config:', error)
  }
  
  return defaultConfig
}

// 保存配置
function writeConfig(config: typeof defaultConfig): void {
  ensureDataDir()
  const configPath = getConfigPath()
  config.updatedAt = new Date().toISOString()
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2))
}

// GET /api/config - 获取配置
configRouter.get('/', (_req, res) => {
  try {
    const config = readConfig()
    // 返回配置，并包含实际使用的路径
    const effectivePath = config.localLibraryPath || path.join(process.cwd(), 'data', 'skills')
    res.json({
      ...config,
      effectiveLocalLibraryPath: effectivePath
    })
  } catch (error) {
    console.error('Error getting config:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

configRouter.post('/', (req, res) => {
  try {
    const { agentType, projectPath, localLibraryPath } = req.body
    
    if (agentType && !['claude-code', 'codex', 'opencode'].includes(agentType)) {
      return res.status(400).json({ error: 'Invalid agentType' })
    }
    
    const config = readConfig()
    
    if (agentType !== undefined) config.agentType = agentType
    if (projectPath !== undefined) config.projectPath = projectPath
    if (localLibraryPath !== undefined) config.localLibraryPath = localLibraryPath
    
    writeConfig(config)
    
    res.json({ success: true, config })
  } catch (error) {
    console.error('Error saving config:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// POST /api/market-links - 保存市场链接

// POST /api/market-links - 保存市场链接
configRouter.post('/market-links', (req, res) => {
  try {
    const { name, url } = req.body
    
    if (!name || !url) {
      return res.status(400).json({ error: '缺少 name 或 url 参数' })
    }
    
    const config = readConfig()
    const newLink = {
      id: Date.now().toString(),
      name,
      url,
      createdAt: new Date().toISOString()
    }
    
    config.savedMarketLinks = [...(config.savedMarketLinks || []), newLink]
    writeConfig(config)
    
    res.json({ success: true, link: newLink })
  } catch (error) {
    console.error('Error saving market link:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// DELETE /api/market-links/:id - 删除市场链接
configRouter.delete('/market-links/:id', (req, res) => {
  try {
    const { id } = req.params
    const config = readConfig()
    
    config.savedMarketLinks = (config.savedMarketLinks || []).filter(link => link.id !== id)
    writeConfig(config)
    
    res.json({ success: true })
  } catch (error) {
    console.error('Error deleting market link:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// 辅助函数：复制目录
function copyDir(src: string, dest: string): void {
  if (!fs.existsSync(src)) return
  
  fs.mkdirSync(dest, { recursive: true })
  
  const entries = fs.readdirSync(src, { withFileTypes: true })
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath)
    } else {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

// 获取默认本地库路径
function getDefaultLocalLibraryPath(): string {
  return path.join(process.cwd(), 'data', 'skills')
}

// 迁移本地库路径
configRouter.post('/migrate-local-library', (req, res) => {
  try {
    const { newPath } = req.body
    
    if (!newPath) {
      return res.status(400).json({ success: false, error: '缺少新路径参数' })
    }
    
    // 读取当前配置
    const config = readConfig()
    const oldPath = config.localLibraryPath || getDefaultLocalLibraryPath()
    const targetPath = newPath
    
    console.log(`Migrating local library from ${oldPath} to ${targetPath}`)
    
    // 检查新旧路径是否相同
    if (path.resolve(oldPath) === path.resolve(targetPath)) {
      return res.json({ 
        success: false, 
        message: '新路径与当前路径相同，无需迁移',
        alreadyExists: true
      })
    }
    
    // 检查旧路径是否存在
    if (!fs.existsSync(oldPath)) {
      config.localLibraryPath = targetPath
      writeConfig(config)
      return res.json({ 
        success: true, 
        message: '路径已更新（旧目录不存在，无需迁移）', 
        migratedCount: 0 
      })
    }
    
    // 检查新路径是否可写
    try {
      fs.mkdirSync(targetPath, { recursive: true })
      const testFile = path.join(targetPath, '.write-test')
      fs.writeFileSync(testFile, 'test')
      fs.unlinkSync(testFile)
    } catch (permError) {
      return res.status(403).json({ success: false, error: '无写入权限' })
    }
    
    let migratedCount = 0
    
    // 复制 official 目录
    const oldOfficial = path.join(oldPath, 'official')
    const newOfficial = path.join(targetPath, 'official')
    if (fs.existsSync(oldOfficial)) {
      copyDir(oldOfficial, newOfficial)
      const officialCount = fs.readdirSync(oldOfficial, { withFileTypes: true }).filter(e => e.isDirectory()).length
      migratedCount += officialCount
      console.log(`Migrated ${officialCount} official skills`)
    }
    
    // 复制 custom 目录
    const oldCustom = path.join(oldPath, 'custom')
    const newCustom = path.join(targetPath, 'custom')
    if (fs.existsSync(oldCustom)) {
      copyDir(oldCustom, newCustom)
      const customCount = fs.readdirSync(oldCustom, { withFileTypes: true }).filter(e => e.isDirectory()).length
      migratedCount += customCount
      console.log(`Migrated ${customCount} custom skills`)
    }
    
    // 删除旧目录
    try {
      fs.rmSync(oldPath, { recursive: true, force: true })
      console.log(`Removed old path: ${oldPath}`)
    } catch (deleteError) {
      console.error('Failed to delete old path:', deleteError)
    }
    
    // 更新配置
    config.localLibraryPath = targetPath
    writeConfig(config)
    
    res.json({ 
      success: true, 
      message: migratedCount > 0 ? '迁移成功' : '路径已更新，无需迁移数据', 
      migratedCount 
    })
  } catch (error) {
    console.error('Migration error:', error)
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})
