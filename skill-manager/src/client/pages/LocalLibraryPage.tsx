import { useState, useEffect } from 'react'
import { Download, Trash2, Upload, Check, Star, RefreshCw, FolderOpen } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import type { Skill } from '@/types'
import * as api from '@/api'

export default function LocalLibraryPage() {
  const {
    selectedAgent,
    localOfficialSkills,
    localCustomSkills,
    setLocalSkills,
    isLoading,
    setIsLoading,
  } = useAppStore()

  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState<'official' | 'custom'>('official')

  // 加载全局 Skills
  useEffect(() => {
    const loadGlobalSkills = async () => {
      setIsLoading(true)
      try {
        const response = await api.scanGlobalSkills(selectedAgent)
        // 将扫描结果分为 official 和 custom（这里简单处理，都放在 custom）
        const skills = response.data.map((s: { name: string; description: string; path: string }, idx: number) => ({
          id: String(idx + 1),
          name: s.name,
          description: s.description,
          path: s.path,
          author: 'local'
        }))
        setLocalSkills([], skills)
      } catch (error) {
        console.error('Error loading global skills:', error)
        setLocalSkills([], [])
      } finally {
        setIsLoading(false)
      }
    }
    
    loadGlobalSkills()
  }, [selectedAgent])

  const currentSkills = activeTab === 'official' ? localOfficialSkills : localCustomSkills

  // 切换选择
  const toggleSelect = (skillId: string) => {
    const newSelected = new Set(selectedSkills)
    if (newSelected.has(skillId)) {
      newSelected.delete(skillId)
    } else {
      newSelected.add(skillId)
    }
    setSelectedSkills(newSelected)
  }

  // 全选
  const selectAll = () => {
    if (selectedSkills.size === currentSkills.length) {
      setSelectedSkills(new Set())
    } else {
      setSelectedSkills(new Set(currentSkills.map(s => s.id)))
    }
  }

  // 刷新列表
  const refreshSkills = async () => {
    setIsLoading(true)
    try {
      const response = await api.scanGlobalSkills(selectedAgent)
      const skills = response.data.map((s: { name: string; description: string; path: string }, idx: number) => ({
        id: String(idx + 1),
        name: s.name,
        description: s.description,
        path: s.path,
        author: 'local'
      }))
      setLocalSkills([], skills)
    } catch (error) {
      console.error('Error refreshing skills:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // 在 Finder 中打开
  const openInFinder = async (skillPath: string) => {
    try {
      await api.openInFinder(skillPath)
    } catch (error) {
      console.error('Error opening directory:', error)
    }
  }

  // 添加到项目
  const addToProject = () => {
    console.log('添加到项目:', selectedSkills)
    alert(`已将 ${selectedSkills.size} 个 Skills 添加到项目`)
    setSelectedSkills(new Set())
  }

  return (
    <div className="p-6">
      {/* 页面标题 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">本地 Skill 库</h2>
        <p className="text-slate-400 mt-1">管理本地存储的 Skills，可批量添加到项目</p>
      </div>

      {/* 操作栏 */}
      <div className="bg-background-card rounded-lg p-4 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={selectAll}
            className="flex items-center gap-2 text-slate-400 hover:text-white"
          >
            <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
              selectedSkills.size === currentSkills.length && currentSkills.length > 0
                ? 'bg-primary-light border-primary-light'
                : 'border-slate-500'
            }`}>
              {selectedSkills.size === currentSkills.length && currentSkills.length > 0 && (
                <Check size={14} className="text-white" />
              )}
            </div>
            <span>全选</span>
          </button>
          <span className="text-slate-500">
            已选择 {selectedSkills.size} 个 Skills
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={refreshSkills}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-background border border-border rounded-lg text-slate-400 hover:text-white hover:border-primary-light transition-colors disabled:opacity-50"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
            刷新
          </button>
          <button
            onClick={addToProject}
            disabled={selectedSkills.size === 0}
            className="flex items-center gap-2 px-4 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={16} />
            添加到项目
          </button>
        </div>
      </div>

      {/* Skills 列表 */}
      <div className="bg-background-card rounded-lg">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400">
            <RefreshCw size={32} className="animate-spin mx-auto mb-4" />
            正在加载...
          </div>
        ) : currentSkills.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <p>暂无全局 Skills</p>
            <p className="text-sm mt-2">当前 Agent: {selectedAgent}</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {currentSkills.map((skill) => (
              <div
                key={skill.id}
                className="p-4 flex items-start gap-4 hover:bg-background transition-colors"
              >
                {/* 选择框 */}
                <button
                  onClick={() => toggleSelect(skill.id)}
                  className={`w-5 h-5 border-2 rounded flex items-center justify-center mt-1 flex-shrink-0 ${
                    selectedSkills.has(skill.id)
                      ? 'bg-primary-light border-primary-light'
                      : 'border-slate-500 hover:border-primary-light'
                  }`}
                >
                  {selectedSkills.has(skill.id) && (
                    <Check size={14} className="text-white" />
                  )}
                </button>

                {/* 内容 */}
                <div className="flex-1">
                  <h4 className="font-medium text-white">{skill.name}</h4>
                  <p className="text-sm text-slate-400 mt-1">{skill.description}</p>
                  <p className="text-xs text-slate-500 mt-1 font-mono">{skill.path}</p>
                </div>

                {/* 操作按钮 */}
                <button
                  onClick={() => openInFinder(skill.path)}
                  className="p-2 text-slate-400 hover:text-primary-light hover:bg-primary-light/10 rounded-lg transition-colors"
                  title="在 Finder 中打开"
                >
                  <FolderOpen size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
