import { Router } from 'express'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

export const skillsRouter = Router()

// Agent 类型对应的技能目录名称
const AGENT_SKILL_DIRS: Record<string, { project: string[]; global: string[] }> = {
  'claude-code': {
    project: ['.claude/skills'],
    global: [path.join(os.homedir(), '.claude', 'skills')]
  },
  'codex': {
    project: ['.codex/skills'],
    global: [path.join(os.homedir(), '.codex', 'skills')]
  },
  'opencode': {
    // OpenCode 同时支持 skill 和 skills
    project: ['.opencode/skill', '.opencode/skills'],
    global: [
      path.join(os.homedir(), '.config', 'opencode', 'skill'),
      path.join(os.homedir(), '.config', 'opencode', 'skills'),
      path.join(os.homedir(), '.agents', 'skills'),
      path.join(os.homedir(), '.agents', 'skill')
    ]
  }
}

// 解析 SKILL.md 获取元数据
function parseSkillManifest(skillPath: string): { name: string; description: string; version: string } {
  const manifestPath = path.join(skillPath, 'SKILL.md')
  const skillName = path.basename(skillPath)
  
  try {
    if (fs.existsSync(manifestPath)) {
      const content = fs.readFileSync(manifestPath, 'utf-8')
      
      // 检查是否使用 YAML frontmatter
      if (content.startsWith('---')) {
        const frontmatterEnd = content.indexOf('---', 3)
        if (frontmatterEnd > 3) {
          const frontmatter = content.slice(3, frontmatterEnd).trim()
          // 解析 YAML frontmatter
          const nameMatch = frontmatter.match(/^name:\s*(.+)$/m)
          const descMatch = frontmatter.match(/^description:\s*(.+)$/m)
          
          if (nameMatch) {
            return {
              name: nameMatch[1].trim(),
              description: descMatch ? descMatch[1].trim().slice(0, 200) : '',
              version: '1.0.0'
            }
          }
        }
      }
      
      // 普通 Markdown 格式：第一行作为名称，后续内容作为描述
      const lines = content.split('\n').filter(l => l.trim())
      const name = lines[0]?.replace(/^#+\s*/, '').trim() || skillName
      const description = lines.slice(1).join(' ').trim().slice(0, 200) || ''
      return { name, description, version: '1.0.0' }
    }
  } catch (error) {
    console.error('Error parsing manifest:', error)
  }
  
  return { name: skillName, description: '', version: '1.0.0' }
}

// 扫描技能目录
function scanSkillsDir(dirPath: string): Array<{ id: string; name: string; description: string; path: string }> {
  const skills: Array<{ id: string; name: string; description: string; path: string }> = []
  
  if (!fs.existsSync(dirPath)) {
    return skills
  }
  
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const skillPath = path.join(dirPath, entry.name)
      const manifest = parseSkillManifest(skillPath)
      skills.push({
        id: entry.name,
        name: manifest.name,
        description: manifest.description,
        path: skillPath
      })
    }
  }
  
  return skills
}

// 扫描项目 Skills
skillsRouter.get('/scan', (req, res) => {
  const { agentType, projectPath } = req.query as { agentType?: string; projectPath?: string }
  
  if (!agentType || !projectPath) {
    return res.status(400).json({ error: 'Missing agentType or projectPath' })
  }
  
  const agentConfig = AGENT_SKILL_DIRS[agentType]
  if (!agentConfig) {
    return res.status(400).json({ error: `Unknown agent type: ${agentType}` })
  }
  
  // 扫描多个可能的目录
  let allSkills: Array<{ id: string; name: string; description: string; path: string }> = []
  for (const skillSubDir of agentConfig.project) {
    const skillsPath = path.join(projectPath as string, skillSubDir)
    const skills = scanSkillsDir(skillsPath)
    allSkills = [...allSkills, ...skills]
    console.log(`Scanning ${skillsPath}: found ${skills.length}`)
  }
  
  console.log(`Scanning ${agentType} skills in ${projectPath}: found ${allSkills.length} total`)
  res.json(allSkills)
})

// 扫描全局 Skills
skillsRouter.get('/global', (req, res) => {
  const { agentType } = req.query as { agentType?: string }
  
  if (!agentType) {
    return res.status(400).json({ error: 'Missing agentType' })
  }
  
  const agentConfig = AGENT_SKILL_DIRS[agentType]
  if (!agentConfig) {
    return res.status(400).json({ error: `Unknown agent type: ${agentType}` })
  }
  
  // 扫描多个可能的全局目录
  let allSkills: Array<{ id: string; name: string; description: string; path: string }> = []
  for (const globalPath of agentConfig.global) {
    const skills = scanSkillsDir(globalPath)
    allSkills = [...allSkills, ...skills]
    console.log(`Scanning global ${globalPath}: found ${skills.length}`)
  }
  
  console.log(`Scanning global ${agentType} skills: found ${allSkills.length} total`)
  res.json(allSkills)
})

// 扫描本地 Skills (使用配置的路径或默认路径)
skillsRouter.get('/local', (_req, res) => {
  // 读取配置获取本地库路径
  let localLibraryPath = ''
  try {
    const configPath = path.join(process.cwd(), 'data', 'config.json')
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'))
      localLibraryPath = config.localLibraryPath
    }
  } catch (e) {
    console.error('Error reading config for local library path:', e)
  }
  
  // 如果没有配置路径，使用默认路径
  const skillsBaseDir = localLibraryPath || path.join(process.cwd(), 'data', 'skills')
  
  console.log(`Scanning local skills from: ${skillsBaseDir}`)
  
  const officialSkills = scanSkillsDir(path.join(skillsBaseDir, 'official'))
  const customSkills = scanSkillsDir(path.join(skillsBaseDir, 'custom'))
  
  console.log(`Scanning local skills: official=${officialSkills.length}, custom=${customSkills.length}`)
  res.json({
    official: officialSkills,
    custom: customSkills
  })
})

// 添加 Skill 到项目
skillsRouter.post('/add', (req, res) => {
  const { skillPath, projectPath, agentType, useSymlink } = req.body as {
    skillPath?: string
    projectPath?: string
    agentType?: string
    useSymlink?: boolean
  }
  
  if (!skillPath || !projectPath || !agentType) {
    return res.status(400).json({ error: 'Missing required fields' })
  }
  
  const agentConfig = AGENT_SKILL_DIRS[agentType]
  if (!agentConfig) {
    return res.status(400).json({ error: `Unknown agent type: ${agentType}` })
  }
  
  const targetDir = path.join(projectPath, agentConfig.project[0])
  const skillName = path.basename(skillPath)
  const targetPath = path.join(targetDir, skillName)
  
  try {
    // 确保目标目录存在
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true })
    }
    
    // 检查源目录是否存在
    if (!fs.existsSync(skillPath)) {
      return res.status(404).json({ error: `Source skill not found: ${skillPath}` })
    }
    
    // 如果目标已存在
    if (fs.existsSync(targetPath)) {
      return res.status(409).json({ error: 'Skill already exists in project' })
    }
    
    if (useSymlink) {
      // 创建符号链接
      fs.symlinkSync(skillPath, targetPath, 'dir')
    } else {
      // 复制目录
      copyDir(skillPath, targetPath)
    }
    
    console.log(`Added skill from ${skillPath} to ${targetPath}, useSymlink: ${useSymlink}`)
    res.json({ success: true })
  } catch (error) {
    console.error('Error adding skill:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// 移除 Skill
skillsRouter.delete('/remove', (req, res) => {
  const { skillName, projectPath, agentType } = req.body as {
    skillName?: string
    projectPath?: string
    agentType?: string
  }
  
  if (!skillName || !projectPath || !agentType) {
    return res.status(400).json({ error: 'Missing required fields' })
  }
  
  const agentConfig = AGENT_SKILL_DIRS[agentType]
  if (!agentConfig) {
    return res.status(400).json({ error: `Unknown agent type: ${agentType}` })
  }
  
  const skillPath = path.join(projectPath, agentConfig.project[0], skillName)
  
  try {
    if (!fs.existsSync(skillPath)) {
      return res.status(404).json({ error: 'Skill not found in project' })
    }
    
    const stats = fs.lstatSync(skillPath)
    if (stats.isSymbolicLink()) {
      fs.unlinkSync(skillPath)
    } else {
      fs.rmSync(skillPath, { recursive: true })
    }
    
    console.log(`Removed skill ${skillName} from ${projectPath}`)
    res.json({ success: true })
  } catch (error) {
    console.error('Error removing skill:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// 获取 Skill 清单
skillsRouter.get('/manifest', (req, res) => {
  const { path: skillPath } = req.query as { path?: string }
  
  if (!skillPath) {
    return res.status(400).json({ error: 'Missing path' })
  }
  
  if (!fs.existsSync(skillPath)) {
    return res.status(404).json({ error: 'Skill path not found' })
  }
  
  const manifest = parseSkillManifest(skillPath)
  res.json(manifest)
})

// 辅助函数：复制目录
function copyDir(src: string, dest: string): void {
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
// 添加 Skill 到全局目录
skillsRouter.post('/add-global', (req, res) => {
  const { skillPath, agentType } = req.body as {
    skillPath?: string
    agentType?: string
  }

  if (!skillPath || !agentType) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  const agentConfig = AGENT_SKILL_DIRS[agentType]
  if (!agentConfig) {
    return res.status(400).json({ error: `Unknown agent type: ${agentType}` })
  }

  // 使用第一个全局目录作为目标
  const targetDir = agentConfig.global[0]
  const skillName = path.basename(skillPath)
  const targetPath = path.join(targetDir, skillName)

  try {
    // 确保目标目录存在
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true })
      console.log(`Created global skills directory: ${targetDir}`)
    }

    // 检查源目录是否存在
    if (!fs.existsSync(skillPath)) {
      return res.status(404).json({ error: `Source skill not found: ${skillPath}` })
    }

    // 如果目标已存在
    if (fs.existsSync(targetPath)) {
      return res.status(409).json({ error: 'Skill already exists in global' })
    }

    // 复制目录
    copyDir(skillPath, targetPath)

    console.log(`Added skill from ${skillPath} to global ${targetPath}`)
    res.json({ success: true })
  } catch (error) {
    console.error('Error adding skill to global:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// 备份 Skill 到本地库
skillsRouter.post('/backup-to-local', (req, res) => {
  const { skillPath, target } = req.body as {
    skillPath?: string
    target?: 'official' | 'custom'
  }

  if (!skillPath || !target) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  // 目标目录
  const dataDir = path.join(process.cwd(), 'data', 'skills')
  const targetDir = path.join(dataDir, target)
  const skillName = path.basename(skillPath)
  const targetPath = path.join(targetDir, skillName)

  try {
    // 确保目标目录存在
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true })
      console.log(`Created local skills directory: ${targetDir}`)
    }

    // 检查源目录是否存在
    if (!fs.existsSync(skillPath)) {
      return res.status(404).json({ error: `Source skill not found: ${skillPath}` })
    }

    // 如果目标已存在
    if (fs.existsSync(targetPath)) {
      return res.status(409).json({ error: 'Skill already exists in local library' })
    }

    // 复制目录
    copyDir(skillPath, targetPath)

    console.log(`Backed up skill from ${skillPath} to local ${targetPath}`)
    res.json({ success: true })
  } catch (error) {
    console.error('Error backing up skill to local:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})
