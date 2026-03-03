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
