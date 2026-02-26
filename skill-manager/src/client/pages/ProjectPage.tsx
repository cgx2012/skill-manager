import { useState } from 'react'
import { Trash2, RefreshCw, ChevronDown, ExternalLink, FolderOpen, Download } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { AGENT_CONFIGS, getAgentConfig } from '@/constants'
import FolderPicker from '@/components/FolderPicker'
import BackupSkillDialog from '@/components/BackupSkillDialog'
import * as api from '@/api'

export default function ProjectPage() {
  const {
    selectedAgent,
    setSelectedAgent,
    currentProjectPath,
    setCurrentProjectPath,
    projectSkills,
    globalSkills,
    localOfficialSkills,
    localCustomSkills,
    isLoading,
    backupSkillToLocal
  } = useAppStore()

  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'project' | 'global'>('project')
  const [backupDialog, setBackupDialog] = useState<{
    isOpen: boolean
    skillPath: string
    skillName: string
  }>({
    isOpen: false,
    skillPath: '',
    skillName: ''
  })

  // 使用 store 中的真实扫描方法
  const handleScan = async () => {
    const { scanProjectSkills: doScan } = useAppStore.getState()
    await doScan()
  }

  // 移除 Skill
  const removeSkill = (skillId: string) => {
    const { removeSkill: doRemove } = useAppStore.getState()
    doRemove(skillId)
  }

  // 在文件管理器中打开目录
  const openInFinder = async (skillPath: string) => {
    try {
      await api.openInFinder(skillPath)
    } catch (error) {
      console.error('Error opening directory:', error)
    }
  }

  // 打开项目目录
  const openProjectDir = async () => {
    if (currentProjectPath) {
      try {
        await api.openInFinder(currentProjectPath)
      } catch (error) {
        console.error('Error opening directory:', error)
      }
    }
  }

  // 检查 Skill 是否已存在于本地库
  const isSkillInLocalLibrary = (skillName: string): boolean => {
    const allLocalSkills = [...localOfficialSkills, ...localCustomSkills]
    return allLocalSkills.some(s => s.id === skillName)
  }

  // 打开备份弹窗
  const openBackupDialog = (skillPath: string, skillName: string) => {
    setBackupDialog({
      isOpen: true,
      skillPath,
      skillName
    })
  }

  // 备份到官方
  const handleBackupToOfficial = async () => {
    const success = await backupSkillToLocal(backupDialog.skillPath, 'official')
    if (success) {
      alert(`已将 ${backupDialog.skillName} 备份到官方 Skills`)
    }
    setBackupDialog({ isOpen: false, skillPath: '', skillName: '' })
  }

  // 备份到自定义
  const handleBackupToCustom = async () => {
    const success = await backupSkillToLocal(backupDialog.skillPath, 'custom')
    if (success) {
      alert(`已将 ${backupDialog.skillName} 备份到自定义 Skills`)
    }
    setBackupDialog({ isOpen: false, skillPath: '', skillName: '' })
  }

  const currentAgentConfig = getAgentConfig(selectedAgent)

  return (
    <div className="p-6">
      {/* 页面标题 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">项目 Skills 管理</h2>
        <p className="text-slate-400 mt-1">扫描和管理指定项目中的 Skills</p>
      </div>

      {/* 控制面板 */}
      <div className="bg-background-card rounded-lg p-4 mb-6">
        <div className="flex gap-4">
          {/* Agent 选择 */}
          <div className="relative">
            <label className="text-sm text-slate-400 block mb-2">AI Agent</label>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-background border border-border rounded-lg text-white hover:border-primary-light transition-colors min-w-[180px]"
            >
              <span>{currentAgentConfig?.icon}</span>
              <span>{currentAgentConfig?.name}</span>
              <ChevronDown size={16} className="ml-auto" />
            </button>
            
            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-full bg-background-card border border-border rounded-lg shadow-lg z-10">
                {AGENT_CONFIGS.map((agent) => (
                  <button
                    key={agent.type}
                    onClick={() => {
                      setSelectedAgent(agent.type)
                      setIsDropdownOpen(false)
                    }}
                    className={`w-full flex items-center gap-2 px-4 py-2 hover:bg-background ${
                      selectedAgent === agent.type ? 'bg-primary' : ''
                    }`}
                  >
                    <span>{agent.icon}</span>
                    <span>{agent.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 项目路径 */}
          <div className="flex-1">
            <label className="text-sm text-slate-400 block mb-2">项目目录</label>
            <FolderPicker
              value={currentProjectPath}
              onChange={setCurrentProjectPath}
              placeholder="选择或输入项目目录路径"
            />
          </div>

          {/* 扫描按钮 */}
          <div className="flex items-end gap-2">
            <button
              onClick={handleScan}
              disabled={!currentProjectPath || isLoading}
              className="flex items-center gap-2 px-6 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
              扫描
            </button>
            <button
              onClick={openProjectDir}
              disabled={!currentProjectPath}
              className="p-2 bg-background border border-border rounded-lg text-slate-400 hover:text-white hover:border-primary-light transition-colors disabled:opacity-50"
              title="在 Finder 中打开项目目录"
            >
              <ExternalLink size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Skills 列表 */}
      <div className="bg-background-card rounded-lg">
        {/* Tab 切换 */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('project')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'project'
                ? 'text-primary-light border-b-2 border-primary-light'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            项目中的 Skills ({projectSkills.length})
          </button>
          <button
            onClick={() => setActiveTab('global')}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === 'global'
                ? 'text-primary-light border-b-2 border-primary-light'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            全局 Skills ({globalSkills.length})
          </button>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-400">
            <RefreshCw size={32} className="animate-spin mx-auto mb-4" />
            正在扫描 Skills...
          </div>
        ) : activeTab === 'project' ? (
          projectSkills.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <p>暂无项目 Skills</p>
              <p className="text-sm mt-2">点击上方扫描按钮扫描项目中的 Skills</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {projectSkills.map((skill) => {
                const inLibrary = isSkillInLocalLibrary(skill.id)
                return (
                  <div
                    key={skill.id}
                    className="p-4 flex items-start justify-between hover:bg-background transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{skill.name}</h4>
                      <p className="text-sm text-slate-400 mt-1">{skill.description}</p>
                      <p className="text-xs text-slate-500 mt-1 font-mono">{skill.path}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!inLibrary && (
                        <button
                          onClick={() => openBackupDialog(skill.path, skill.name)}
                          className="p-2 text-slate-400 hover:text-primary-light hover:bg-primary-light/10 rounded-lg transition-colors"
                          title="备份到本地库"
                        >
                          <Download size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => openInFinder(skill.path)}
                        className="p-2 text-slate-400 hover:text-primary-light hover:bg-primary-light/10 rounded-lg transition-colors"
                        title="在 Finder 中打开"
                      >
                        <FolderOpen size={18} />
                      </button>
                      <button
                        onClick={() => removeSkill(skill.id)}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="移除 Skill"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        ) : (
          globalSkills.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <p>暂无全局 Skills</p>
              <p className="text-sm mt-2">当前 Agent: {selectedAgent}</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {globalSkills.map((skill) => {
                const inLibrary = isSkillInLocalLibrary(skill.id)
                return (
                  <div
                    key={skill.id}
                    className="p-4 flex items-start justify-between hover:bg-background transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{skill.name}</h4>
                      <p className="text-sm text-slate-400 mt-1">{skill.description}</p>
                      <p className="text-xs text-slate-500 mt-1 font-mono">{skill.path}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!inLibrary && (
                        <button
                          onClick={() => openBackupDialog(skill.path, skill.name)}
                          className="p-2 text-slate-400 hover:text-primary-light hover:bg-primary-light/10 rounded-lg transition-colors"
                          title="备份到本地库"
                        >
                          <Download size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => openInFinder(skill.path)}
                        className="p-2 text-slate-400 hover:text-primary-light hover:bg-primary-light/10 rounded-lg transition-colors"
                        title="在 Finder 中打开"
                      >
                        <FolderOpen size={18} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        )}
      </div>

      {/* 备份弹窗 */}
      <BackupSkillDialog
        isOpen={backupDialog.isOpen}
        onClose={() => setBackupDialog({ isOpen: false, skillPath: '', skillName: '' })}
        onBackupToOfficial={handleBackupToOfficial}
        onBackupToCustom={handleBackupToCustom}
        skillName={backupDialog.skillName}
      />
    </div>
  )
}
