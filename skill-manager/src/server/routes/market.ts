import { Router } from 'express'
import * as fs from 'fs'
import * as path from 'path'
import * as https from 'https'
import { execSync } from 'child_process'
import * as os from 'os'
export const marketRouter = Router()

// 本地库路径
const LOCAL_LIBRARY_PATH = path.join(process.env.HOME || '', 'SkillManager')

// 获取默认本地库路径
function getDefaultLocalLibraryPath(): string {
  return path.join(process.cwd(), 'data', 'skills')
}

// 获取配置
function getConfig(): { localLibraryPath?: string } {
  try {
    const configPath = path.join(process.cwd(), 'data', 'config.json')
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8'))
    }
  } catch (e) {
    console.error('Error reading config:', e)
  }
  return {}
}
// GitHub API 请求辅助函数
function fetchGitHub(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Skill-Manager',
        'Accept': 'application/vnd.github.v3+json'
      }
    }, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch (e) {
          reject(e)
        }
      })
    })
    req.on('error', reject)
    req.setTimeout(10000, () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })
  })
}

// 搜索 Skills (从 GitHub 搜索)
marketRouter.get('/search', async (req, res) => {
  const { q = '', page = 1, limit = 20 } = req.query
  
  try {
    // 使用 GitHub API 搜索包含 "skill" 主题的仓库
    const query = encodeURIComponent(`${q} topic:skill in:name,description`)
    const url = `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&page=${page}&per_page=${limit}`
    
    const data = await fetchGitHub(url)
    
    const items = (data.items || []).map((repo: any) => ({
      id: repo.id.toString(),
      name: repo.name,
      description: repo.description || '',
      stars: repo.stargazers_count,
      downloads: repo.forks_count,
      author: repo.owner.login,
      url: repo.html_url,
      updatedAt: repo.updated_at
    }))
    
    res.json({
      items,
      total: data.total_count || 0,
      page: Number(page),
      limit: Number(limit)
    })
  } catch (error) {
    console.error('Search error:', error)
    // 返回空结果而不是错误
    res.json({
      items: [],
      total: 0,
      page: Number(page),
      limit: Number(limit)
    })
  }
})

// 获取热门 Skills
marketRouter.get('/trending', async (_req, res) => {
  try {
    // 获取 GitHub 上最热门的 skill 相关仓库
    const url = 'https://api.github.com/search/repositories?q=topic:skill&sort=stars&order=desc&per_page=10'
    const data = await fetchGitHub(url)
    
    const trending = (data.items || []).map((repo: any) => ({
      id: repo.id.toString(),
      name: repo.name,
      description: repo.description || '',
      stars: repo.stargazers_count,
      downloads: repo.forks_count,
      author: repo.owner.login,
      url: repo.html_url
    }))
    
    res.json(trending)
  } catch (error) {
    console.error('Trending error:', error)
    res.json([])
  }
})

// 搜索 Skills (从 skills.sh 搜索)
marketRouter.get('/search/skills-sh', async (req, res) => {
  const { q = '', limit = 20 } = req.query
  try {
    // 调用 skills.sh API
    const url = `https://skills.sh/api/search?q=${encodeURIComponent(q as string)}&limit=${limit}`
    const response = await fetch(url)
    const data = await response.json() as { skills?: any[] }
    
    
    const items = (data.skills || []).map((skill: any) => ({
      id: skill.id,
      name: skill.name,
      description: '',
      author: skill.source || '',
      stars: 0,
      downloads: skill.installs || 0,
      tags: ['skills.sh'],
      repoUrl: `https://github.com/${skill.source}`,
      source: 'skills.sh'
    }))
    
    res.json({
      items,
      total: items.length,
      source: 'skills.sh'
    })
  } catch (error) {
    console.error('Skills.sh search error:', error)
    res.json({
      items: [],
      total: 0,
      source: 'skills.sh'
    })
  }
})
// 下载 Skill 到本地库（智能提取子目录）
marketRouter.post('/download', async (req, res) => {
  const { repoUrl, skillName } = req.body as { repoUrl?: string; skillName?: string }
  
  if (!repoUrl || !skillName) {
    return res.status(400).json({ error: 'Missing repoUrl or skillName' })
  }
  
  // 获取本地库路径
  const config = getConfig()
  const localLibraryPath = config.localLibraryPath || getDefaultLocalLibraryPath()
  const officialDir = path.join(localLibraryPath, 'official')
  
  // 确保官方目录存在
  if (!fs.existsSync(officialDir)) {
    fs.mkdirSync(officialDir, { recursive: true })
  }
  
  let tempDir: string | null = null
  
  try {
    const destSkillDir = path.join(officialDir, skillName)
    
    // 检查是否已存在
    if (fs.existsSync(destSkillDir)) {
      return res.json({
        success: true,
        alreadyExists: true,
        path: destSkillDir,
        name: skillName,
        message: '该 Skill 已存在于本地库'
      })
    }
    
    // 确保 repoUrl 是完整的 git URL
    let cloneUrl = repoUrl
    if (!repoUrl.startsWith('http')) {
      cloneUrl = `https://github.com/${repoUrl}.git`
    } else if (!repoUrl.endsWith('.git')) {
      cloneUrl = `${repoUrl}.git`
    }
    
    // 1. 创建临时目录
    tempDir = path.join(os.tmpdir(), `skill-${Date.now()}`)
    fs.mkdirSync(tempDir, { recursive: true })
    console.log('Created temp dir:', tempDir)
    
    // 2. 克隆到临时目录
    console.log('Cloning from:', cloneUrl)
    execSync(`git clone --depth 1 "${cloneUrl}" "${tempDir}"`, {
      stdio: 'pipe'
    })
    
    // 3. 查找 SKILL.md
    const findSkillMd = (dir: string): string | null => {
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true })
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name)
          if (entry.isDirectory() && !entry.name.startsWith('.')) {
            // 检查是否是 skill 目录
            const skillMdPath = path.join(fullPath, 'SKILL.md')
            if (fs.existsSync(skillMdPath)) {
              return fullPath
            }
            // 递归查找
            const found = findSkillMd(fullPath)
            if (found) return found
          }
        }
      } catch (e) {
        console.error('Error finding SKILL.md:', e)
      }
      return null
    }
    
    // 查找包含 skillName 的目录
    const findSkillDirectory = (dir: string, targetName: string): string | null => {
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true })
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name)
          if (entry.isDirectory() && !entry.name.startsWith('.')) {
            // 检查是否是目标 skill 目录
            if (entry.name === targetName) {
              const skillMdPath = path.join(fullPath, 'SKILL.md')
              if (fs.existsSync(skillMdPath)) {
                return fullPath
              }
            }
            // 递归查找
            const found = findSkillDirectory(fullPath, targetName)
            if (found) return found
          }
        }
      } catch (e) {
        console.error('Error finding skill directory:', e)
      }
      return null
    }
    
    // 首先查找包含 SKILL.md 的 skill 目录
    let sourceSkillDir: string | null = null
    
    // 尝试 1: 查找精确匹配的 skill 名称
    sourceSkillDir = findSkillDirectory(tempDir, skillName)
    
    // 尝试 2: 如果没找到，查找任何包含 SKILL.md 的目录
    if (!sourceSkillDir) {
      sourceSkillDir = findSkillMd(tempDir)
    }
    
    // 尝试 3: 如果还是没找到，检查根目录
    if (!sourceSkillDir) {
      const rootSkillMd = path.join(tempDir, 'SKILL.md')
      if (fs.existsSync(rootSkillMd)) {
        sourceSkillDir = tempDir
      }
    }
    
    if (!sourceSkillDir) {
      throw new Error('未找到 SKILL.md 文件，该仓库可能不是有效的 skill 仓库')
    }
    
    console.log('Found skill directory:', sourceSkillDir)
    
    // 4. 复制 skill 目录到官方目录
    fs.cpSync(sourceSkillDir, destSkillDir, { recursive: true })
    console.log('Copied skill to:', destSkillDir)
    
    res.json({
      success: true,
      path: destSkillDir,
      name: skillName,
      cloneUrl
    })
  } catch (error) {
    console.error('Download error:', error)
    
    // 5. 清理：如果失败，确保刪除目标目录（如果创建了）
    try {
      const config = getConfig()
      const localLibraryPath = config.localLibraryPath || getDefaultLocalLibraryPath()
      const officialDir = path.join(localLibraryPath, 'official')
      const destSkillDir = path.join(officialDir, skillName)
      if (fs.existsSync(destSkillDir)) {
        fs.rmSync(destSkillDir, { recursive: true, force: true })
      }
    } catch (e) {
      console.error('Error cleaning up destination:', e)
    }
    
    res.status(500).json({ error: (error as Error).message })
  } finally {
    // 6. 清理临时目录
    if (tempDir && fs.existsSync(tempDir)) {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true })
        console.log('Cleaned up temp dir:', tempDir)
      } catch (e) {
        console.error('Error cleaning up temp dir:', e)
      }
    }
  }
})

// 获取热门 Skills


// 获取 Skill 详情
marketRouter.get('/skill/:id', async (req, res) => {
  const { id } = req.params
  
  try {
    // 尝试用 ID 作为仓库 ID
    const repoUrl = `https://api.github.com/repositories/${id}`
    const repo = await fetchGitHub(repoUrl)
    
    // 获取 README
    let readme = ''
    try {
      const readmeUrl = `https://api.github.com/repos/${repo.full_name}/readme`
      const readmeData = await fetchGitHub(readmeUrl)
      // Base64 解码
      readme = Buffer.from(readmeData.content, 'base64').toString('utf-8')
    } catch (e) {
      // README 获取失败不影响主要功能
    }
    
    res.json({
      id: repo.id.toString(),
      name: repo.name,
      description: repo.description || '',
      stars: repo.stargazers_count,
      downloads: repo.forks_count,
      author: repo.owner.login,
      url: repo.html_url,
      readme: readme.slice(0, 5000) // 限制长度
    })
  } catch (error) {
    console.error('Get skill error:', error)
    res.status(404).json({ error: 'Skill not found' })
  }
})

// 按分类获取 (使用 GitHub topics)
marketRouter.get('/category/:category', async (req, res) => {
  const { category } = req.params
  
  try {
    const url = `https://api.github.com/search/repositories?q=topic:${category}&sort=stars&order=desc&per_page=20`
    const data = await fetchGitHub(url)
    
    const items = (data.items || []).map((repo: any) => ({
      id: repo.id.toString(),
      name: repo.name,
      description: repo.description || '',
      stars: repo.stargazers_count,
      downloads: repo.forks_count,
      author: repo.owner.login,
      url: repo.html_url
    }))
    
    res.json(items)
  } catch (error) {
    console.error('Category error:', error)
    res.json([])
  }
})

// 获取本地库中的 Skills
marketRouter.get('/local', (_req, res) => {
  const localPath = LOCAL_LIBRARY_PATH
  
  const skills: Array<{ name: string; path: string; type: string }> = []
  
  // 扫描官方 Skills
  const officialPath = path.join(localPath, 'official')
  if (fs.existsSync(officialPath)) {
    const entries = fs.readdirSync(officialPath, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory()) {
        skills.push({
          name: entry.name,
          path: path.join(officialPath, entry.name),
          type: 'official'
        })
      }
    }
  }
  
  // 扫描自定义 Skills
  const customPath = path.join(localPath, 'custom')
  if (fs.existsSync(customPath)) {
    const entries = fs.readdirSync(customPath, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory()) {
        skills.push({
          name: entry.name,
          path: path.join(customPath, entry.name),
          type: 'custom'
        })
      }
    }
  }
  
  res.json(skills)
})
