import { Router } from 'express'
import * as fs from 'fs'
import * as path from 'path'
import { execSync } from 'child_process'

export const dialogRouter = Router()

// 获取文件夹选择器（通过 webkitdirectory input）
// 后端返回一个可用路径列表供前端使用
dialogRouter.post('/folder', (req, res) => {
  try {
    // 获取用户目录作为默认选项
    const homeDir = process.env.HOME || process.env.USERPROFILE || '/'
    
    // 列出用户目录下的常见项目目录
    const suggestions = []
    
    // 检查常见目录
    const commonDirs = [
      path.join(homeDir, 'Documents'),
      path.join(homeDir, 'Desktop'),
      path.join(homeDir, 'Downloads'),
      path.join(homeDir, 'Projects'),
    ]
    
    for (const dir of commonDirs) {
      if (fs.existsSync(dir)) {
        const entries = fs.readdirSync(dir, { withFileTypes: true })
          .filter(entry => entry.isDirectory())
          .slice(0, 10) // 限制数量
          .map(entry => path.join(dir, entry.name))
        
        suggestions.push(...entries)
      }
    }
    
    res.json({
      homeDir,
      suggestions: suggestions.slice(0, 20)
    })
  } catch (error) {
    console.error('Error getting folder dialog info:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// 获取目录内容（用于浏览）
dialogRouter.get('/directory', (req, res) => {
  const { path: dirPath } = req.query as { path?: string }
  
  if (!dirPath) {
    return res.status(400).json({ error: 'Missing path parameter' })
  }
  
  try {
    if (!fs.existsSync(dirPath)) {
      return res.status(404).json({ error: 'Directory not found' })
    }
    
    const entries = fs.readdirSync(dirPath, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => ({
        name: entry.name,
        path: path.join(dirPath, entry.name)
      }))
    
    res.json(entries)
  } catch (error) {
    console.error('Error reading directory:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

// 在文件管理器中打开目录
dialogRouter.post('/open', (req, res) => {
  const { path: dirPath } = req.body as { path?: string }
  
  if (!dirPath) {
    return res.status(400).json({ error: 'Missing path' })
  }
  
  try {
    if (!fs.existsSync(dirPath)) {
      return res.status(404).json({ error: 'Path not found' })
    }
    
    // 根据平台使用不同的命令打开目录
    const isWindows = process.platform === 'win32'
    
    if (isWindows) {
      execSync(`explorer "${dirPath}"`, { stdio: 'ignore' })
    } else {
      execSync(`open "${dirPath}"`, { stdio: 'ignore' })
    }
    
    res.json({ success: true })
  } catch (error) {
    console.error('Error opening directory:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})
