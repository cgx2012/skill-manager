import { useState, useEffect } from 'react'
import { FolderOpen, Trash2, RefreshCw, ChevronDown } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { AGENT_CONFIGS, getAgentConfig } from '@/constants'
import type { Skill } from '@/types'

export default function ProjectPage() {
  const {
    selectedAgent,
    setSelectedAgent,
    currentProjectPath,
    setCurrentProjectPath,
    projectSkills,
    setProjectSkills,
    isLoading,
    setIsLoading,
  } = useAppStore()

  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // 模拟扫描 Skills
  const scanProjectSkills = async () => {
    if (!currentProjectPath) return

    setIsLoading(true)
    
    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 模拟扫描结果
    const mockSkills: Skill[] = [
      {
        id: '1',
        name: 'git-workflow',
        description: 'Git 工作流最佳实践，包含 commit、branch、merge 等操作指南',
        path: `${currentProjectPath}/.claude/skills/git-workflow`,
        author: 'claude-code',
      },
      {
        id: '2',
        name: 'code-review',
        description: '代码审查指南，提供代码审查的标准和最佳实践',
        path: `${currentProjectPath}/.claude/skills/code-review`,
        author: 'anthropics',
      },
      {
        id: '3',
        name: 'typescript-best-practices',
        description: 'TypeScript 最佳实践，包含类型设计、泛型、接口等',
        path: `${currentProjectPath}/.claude/skills/typescript-best-practices`,
        author: 'community',
      },
    ]

    setProjectSkills(mockSkills)
    setIsLoading(false)
  }

  // 移除 Skill
  const removeSkill = (skillId: string) => {
    setProjectSkills(projectSkills.filter(s => s.id !== skillId))
  }

  // 选择文件夹
  const selectFolder = () => {
    // 在实际应用中，这里会调用 Electron 的文件选择对话框
    // 模拟选择文件夹
    setCurrentProjectPath('/Users/cgx/my-project')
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
            <div className="flex gap-2">
              <input
                type="text"
                value={currentProjectPath}
                onChange={(e) => setCurrentProjectPath(e.target.value)}
                placeholder="选择或输入项目目录路径"
                className="flex-1 px-4 py-2 bg-background border border-border rounded-lg text-white placeholder-slate-500 focus:border-primary-light focus:outline-none"
              />
              <button
                onClick={selectFolder}
                className="px-4 py-2 bg-background border border-border rounded-lg text-slate-400 hover:text-white hover:border-primary-light transition-colors"
              >
                <FolderOpen size={20} />
              </button>
            </div>
          </div>

          {/* 扫描按钮 */}
          <div className="flex items-end">
            <button
              onClick={scanProjectSkills}
              disabled={!currentProjectPath || isLoading}
              className="flex items-center gap-2 px-6 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
              扫描
            </button>
          </div>
        </div>
      </div>

      {/* Skills 列表 */}
      <div className="bg-background-card rounded-lg">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-white">
            项目中的 Skills ({projectSkills.length})
          </h3>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-400">
            <RefreshCw size={32} className="animate-spin mx-auto mb-4" />
            正在扫描 Skills...
          </div>
        ) : projectSkills.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <FolderOpen size={48} className="mx-auto mb-4 opacity-50" />
            <p>请选择项目目录并点击扫描</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {projectSkills.map((skill) => (
              <div
                key={skill.id}
                className="p-4 flex items-start justify-between hover:bg-background transition-colors"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-white">{skill.name}</h4>
                  <p className="text-sm text-slate-400 mt-1">{skill.description}</p>
                  <p className="text-xs text-slate-500 mt-1 font-mono">{skill.path}</p>
                </div>
                <button
                  onClick={() => removeSkill(skill.id)}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                  title="移除 Skill"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
