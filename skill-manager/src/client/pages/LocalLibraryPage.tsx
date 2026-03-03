import { useState, useEffect } from 'react'
import { Check, RefreshCw, FolderOpen, Upload } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import AddSkillDialog from '@/components/AddSkillDialog'
import type { Skill } from '@/types'

export default function LocalLibraryPage() {
  const {
    localOfficialSkills,
    localCustomSkills,
    isLoading,
    selectedAgent,
    currentProjectPath,
    addSkill,
    addSkillToGlobal,
    setError
  } = useAppStore()

  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState<'official' | 'custom'>('official')
  const [showDialog, setShowDialog] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [localPathInput, setLocalPathInput] = useState('')
  const [showPathInput, setShowPathInput] = useState(false)
  const [isMigrating, setIsMigrating] = useState(false)

  // 加载本地 Skills
  useEffect(() => {
    const { scanLocalSkills: loadLocal } = useAppStore.getState()
    loadLocal()
  }, [])

  const currentSkills = activeTab === 'official' ? localOfficialSkills : localCustomSkills

  // 获取选中的 Skills 的完整信息
  const getSelectedSkillsInfo = (): Skill[] => {
    return currentSkills.filter(s => selectedSkills.has(s.id))
  }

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
    const { scanLocalSkills: loadLocal } = useAppStore.getState()
    await loadLocal()
  }

  // 处理路径迁移
  const handleMigratePath = async () => {
    if (!localPathInput) {
      alert('请输入路径')
      return
    }
    const confirmed = confirm('确定要修改本地库路径吗？系统将迁移数据到新路径。')
    if (!confirmed) return
    
    setIsMigrating(true)
    try {
      const { default: api } = await import('@/api')
      const response = await api.migrateLocalLibrary(localPathInput)
      const data = response.data
      if (data.success) {
        alert(`迁移完成！共迁移 ${data.migratedCount} 个 Skills`)
        setShowPathInput(false)
        setLocalPathInput('')
        const { scanLocalSkills: loadLocal } = useAppStore.getState()
        await loadLocal()
      } else {
        alert('迁移失败: ' + (data.error || '未知错误'))
      }
    } catch (error) {
      alert('迁移失败: ' + (error as Error).message)
    } finally {
      setIsMigrating(false)
    }
  }

  // 在 Finder 中打开
  const openInFinder = async (skillPath: string) => {
    try {
      const { default: api } = await import('@/api')
      await api.openInFinder(skillPath)
    } catch (error) {
      console.error('Error opening directory:', error)
    }
  }

  // 点击添加按钮 - 显示选择弹窗
  const handleAddClick = () => {
    if (selectedSkills.size === 0) return
    setShowDialog(true)
  }

  // 添加到全局
  const handleAddToGlobal = async () => {
    setIsAdding(true)
    const skillsToAdd = getSelectedSkillsInfo()
    
    try {
      for (const skill of skillsToAdd) {
        const success = await addSkillToGlobal(skill.path)
        if (!success) {
          setError(`添加 ${skill.name} 到全局失败`)
          setShowDialog(false)
          setIsAdding(false)
          return
        }
      }
      alert(`已将 ${skillsToAdd.length} 个 Skills 添加到全局`)
      setSelectedSkills(new Set())
      setShowDialog(false)
    } catch (error) {
      console.error('Error adding to global:', error)
      setError('添加 Skills 到全局失败')
    } finally {
      setIsAdding(false)
    }
  }

  // 添加到项目
  const handleAddToProject = async () => {
    if (!currentProjectPath) {
      setError('请先在项目页面配置项目地址')
      setShowDialog(false)
      return
    }

    setIsAdding(true)
    const skillsToAdd = getSelectedSkillsInfo()
    
    try {
      for (const skill of skillsToAdd) {
        const success = await addSkill(skill.path)
        if (!success) {
          setError(`添加 ${skill.name} 到项目失败`)
          setShowDialog(false)
          setIsAdding(false)
          return
        }
      }
      alert(`已将 ${skillsToAdd.length} 个 Skills 添加到项目`)
      setSelectedSkills(new Set())
      setShowDialog(false)
    } catch (error) {
      console.error('Error adding to project:', error)
      setError('添加 Skills 到项目失败')
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="p-6">
      {/* 页面标题 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">本地 Skill 库</h2>
        <p className="text-slate-400 mt-1">管理本地存储的 Skills，可批量添加到项目或全局</p>
      </div>

      {/* 路径配置栏 */}
      <div className="bg-background-card rounded-lg p-4 mb-4">
        <div className="flex items-center gap-4">
          <FolderOpen size={20} className="text-primary-light" />
          <span className="text-white font-medium">本地库路径:</span>
          {!showPathInput ? (
            <button
              onClick={() => setShowPathInput(true)}
              className="text-primary-light hover:underline text-sm"
            >
              点击修改路径
            </button>
          ) : (
            <>
              <input
                type="text"
                value={localPathInput}
                onChange={(e) => setLocalPathInput(e.target.value)}
                placeholder="输入新路径"
                className="flex-1 px-3 py-1.5 bg-background border border-border rounded-lg text-white text-sm placeholder-slate-500 focus:border-primary-light focus:outline-none"
              />
              <button
                onClick={handleMigratePath}
                disabled={isMigrating}
                className="px-3 py-1.5 bg-primary-light text-white rounded-lg text-sm hover:bg-primary disabled:opacity-50"
              >
                {isMigrating ? '迁移中...' : '迁移'}
              </button>
              <button
                onClick={() => { setShowPathInput(false); setLocalPathInput(''); }}
                className="px-3 py-1.5 text-slate-400 hover:text-white text-sm"
              >
                取消
              </button>
            </>
          )}
        </div>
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
            onClick={handleAddClick}
            disabled={selectedSkills.size === 0 || isAdding}
            className="flex items-center gap-2 px-4 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={16} />
            添加到
          </button>
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="bg-background-card rounded-lg mb-4">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('official')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'official'
                ? 'text-primary-light border-b-2 border-primary-light'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            官方 Skills ({localOfficialSkills.length})
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'custom'
                ? 'text-primary-light border-b-2 border-primary-light'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            自定义 Skills ({localCustomSkills.length})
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
            <p>暂无{activeTab === 'official' ? '官方' : '自定义'} Skills</p>
            <p className="text-sm mt-2">可从市场下载或添加自定义 Skills</p>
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

      {/* 添加目标选择弹窗 */}
      <AddSkillDialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
        onAddToGlobal={handleAddToGlobal}
        onAddToProject={handleAddToProject}
        hasProjectPath={!!currentProjectPath}
        projectPath={currentProjectPath}
        agentType={selectedAgent}
        skillCount={selectedSkills.size}
      />
    </div>
  )
}