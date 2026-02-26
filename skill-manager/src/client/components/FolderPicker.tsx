import { useState, useEffect } from 'react'
import { FolderOpen, ChevronRight, Home, Search, Loader2, Check } from 'lucide-react'
import * as api from '@/api'

interface FolderPickerProps {
  value: string
  onChange: (path: string) => void
  placeholder?: string
}

export default function FolderPicker({ value, onChange, placeholder = '选择或输入目录路径' }: FolderPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentPath, setCurrentPath] = useState('')
  const [inputPath, setInputPath] = useState('')  // 用于显示和路径导航
  const [searchQuery, setSearchQuery] = useState('')  // 用于搜索过滤
  const [subDirs, setSubDirs] = useState<Array<{ name: string; path: string }>>([])
  const [filteredDirs, setFilteredDirs] = useState<Array<{ name: string; path: string }>>([])
  const [loading, setLoading] = useState(false)

  // 初始化加载目录
  useEffect(() => {
    if (isOpen && !currentPath) {
      handleOpen()
    }
  }, [isOpen])

  // 搜索过滤 - 使用独立的 searchQuery
  useEffect(() => {
    if (searchQuery && subDirs.length > 0) {
      const filtered = subDirs.filter(dir => 
        dir.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredDirs(filtered)
    } else {
      setFilteredDirs(subDirs)
    }
  }, [searchQuery, subDirs])

  const handleOpen = async () => {
    setLoading(true)
    setSearchQuery('')
    try {
      const response = await api.getFolderDialog()
      const homeDir = response.data.homeDir || ''
      setCurrentPath(homeDir)
      setInputPath(homeDir)
      await loadSubDirs(homeDir)
    } catch (error) {
      console.error('Error fetching folders:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSubDirs = async (path: string) => {
    try {
      const response = await api.getDirectoryContents(path)
      setSubDirs(response.data || [])
      setFilteredDirs(response.data || [])
    } catch (error) {
      console.error('Error loading sub dirs:', error)
      setSubDirs([])
      setFilteredDirs([])
    }
  }

  const handleNavigate = async (path: string) => {
    setLoading(true)
    setCurrentPath(path)
    setInputPath(path)
    setSearchQuery('')
    await loadSubDirs(path)
    setLoading(false)
  }

  const handleGoBack = () => {
    const parts = currentPath.split('/').filter(Boolean)
    if (parts.length > 1) {
      parts.pop()
      const parentPath = '/' + parts.join('/')
      handleNavigate(parentPath)
    }
  }

  const handleGoHome = () => {
    handleOpen()
  }

  const handleSelect = (path: string) => {
    onChange(path)
    setIsOpen(false)
    setInputPath('')
    setSearchQuery('')
    setSubDirs([])
  }

  // 前往按钮：如果是路径则导航
  const handleConfirm = async () => {
    if (!searchQuery) return
    
    // 检查输入是否像路径（以 / 开头或包含 /）
    const isPathLike = searchQuery.startsWith('/') || 
      (searchQuery.includes('/') && !searchQuery.includes(' '))
    
    if (isPathLike) {
      setLoading(true)
      try {
        const response = await api.getDirectoryContents(searchQuery)
        if (response.data) {
          await handleNavigate(searchQuery)
          setSearchQuery('')
          return
        }
      } catch {
        // 不是有效目录，忽略
      } finally {
        setLoading(false)
      }
    }
  }

  const displayDirs = searchQuery ? filteredDirs : subDirs

  // 获取当前目录名称
  const currentDirName = currentPath.split('/').pop() || currentPath

  return (
    <div className="relative flex-1">
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-4 py-2 bg-background border border-border rounded-lg text-white placeholder-slate-500 focus:border-primary-light focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="px-4 py-2 bg-background border border-border rounded-lg text-slate-400 hover:text-white hover:border-primary-light transition-colors"
          title="选择文件夹"
        >
          <FolderOpen size={20} />
        </button>
      </div>

      {/* 文件夹选择弹窗 */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-background-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          {/* 搜索输入框 */}
          <div className="p-3 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-background border border-border rounded-lg">
                <Search size={16} className="text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      // 如果输入的是路径则导航，否则不操作
                      if (searchQuery.startsWith('/') || (searchQuery.includes('/') && !searchQuery.includes(' '))) {
                        handleConfirm()
                      }
                    }
                  }}
                  placeholder="输入名称搜索或路径前往..."
                  className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* 选择当前目录按钮 */}
          <div className="p-2 border-b border-border bg-slate-800/50">
            <button
              onClick={() => handleSelect(currentPath)}
              className="w-full py-2 flex items-center justify-center gap-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors"
            >
              <Check size={18} />
              选择此目录: {currentDirName}
            </button>
          </div>

          {/* 导航栏 */}
          <div className="px-3 py-2 border-b border-border bg-background flex items-center gap-2">
            <button
              onClick={handleGoHome}
              className="p-1 hover:bg-slate-700 rounded"
              title="返回主目录"
            >
              <Home size={16} className="text-slate-400" />
            </button>
            <button
              onClick={handleGoBack}
              disabled={!currentPath || currentPath.split('/').filter(Boolean).length <= 1}
              className="p-1 hover:bg-slate-700 rounded disabled:opacity-50"
              title="返回上级"
            >
              <ChevronRight size={16} className="text-slate-400 rotate-180" />
            </button>
            <span className="text-sm text-slate-400 truncate">{currentPath}</span>
          </div>

          {/* 目录列表 */}
          <div className="max-h-60 overflow-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 size={24} className="text-slate-400 animate-spin" />
              </div>
            ) : displayDirs.length > 0 ? (
              <div className="p-2">
                {displayDirs.map((dir) => (
                  <button
                    key={dir.path}
                    onClick={() => handleNavigate(dir.path)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded text-left text-slate-300 hover:bg-slate-700 hover:text-white"
                  >
                    <FolderOpen size={16} className="text-slate-500" />
                    <span className="truncate">{dir.name}</span>
                    <ChevronRight size={14} className="ml-auto text-slate-600" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-500 py-8">
                {searchQuery ? '无匹配的目录' : '此目录为空'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
