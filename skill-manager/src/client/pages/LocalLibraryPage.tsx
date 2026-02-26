import { useState, useEffect } from 'react'
import { Download, Trash2, Upload, Check, Star } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import type { Skill } from '@/types'

export default function LocalLibraryPage() {
  const {
    localOfficialSkills,
    localCustomSkills,
    setLocalSkills,
    isLoading,
    setIsLoading,
  } = useAppStore()

  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState<'official' | 'custom'>('official')

  // 模拟加载本地 Skills
  useEffect(() => {
    setIsLoading(true)
    
    // 模拟延迟
    setTimeout(() => {
      const mockOfficial: Skill[] = [
        {
          id: '1',
          name: 'frontend-design',
          description: '前端设计最佳实践，包含组件设计、CSS 规范、响应式布局等',
          path: '~/SkillManager/official/frontend-design',
          author: 'anthropics',
          stars: 3200,
        },
        {
          id: '2',
          name: 'code-review',
          description: '专业代码审查指南，帮助进行有效的代码审查',
          path: '~/SkillManager/official/code-review',
          author: 'anthropics',
          stars: 2800,
        },
        {
          id: '3',
          name: 'git-workflow',
          description: 'Git 工作流最佳实践，涵盖分支策略、提交规范等',
          path: '~/SkillManager/official/git-workflow',
          author: 'claude-code',
          stars: 1500,
        },
      ]

      const mockCustom: Skill[] = [
        {
          id: '4',
          name: 'my-company-style',
          description: '公司内部代码风格规范',
          path: '~/SkillManager/custom/my-company-style',
          author: 'my-company',
        },
        {
          id: '5',
          name: 'project-template',
          description: '项目模板生成器',
          path: '~/SkillManager/custom/project-template',
          author: 'my-company',
        },
      ]

      setLocalSkills(mockOfficial, mockCustom)
      setIsLoading(false)
    }, 500)
  }, [])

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

  // 添加到项目
  const addToProject = () => {
    console.log('添加到项目:', selectedSkills)
    alert(`已将 ${selectedSkills.size} 个 Skills 添加到项目`)
    setSelectedSkills(new Set())
  }

  // 添加到全局
  const addToGlobal = () => {
    console.log('添加到全局:', selectedSkills)
    alert(`已将 ${selectedSkills.size} 个 Skills 添加到全局`)
    setSelectedSkills(new Set())
  }

  return (
    <div className="p-6">
      {/* 页面标题 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">本地 Skill 库</h2>
        <p className="text-slate-400 mt-1">管理本地存储的 Skills，可批量添加到项目或全局</p>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('official')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'official'
              ? 'bg-primary-light text-white'
              : 'bg-background-card text-slate-400 hover:text-white'
          }`}
        >
          官方 Skills ({localOfficialSkills.length})
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'custom'
              ? 'bg-primary-light text-white'
              : 'bg-background-card text-slate-400 hover:text-white'
          }`}
        >
          自定义 Skills ({localCustomSkills.length})
        </button>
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
            onClick={addToProject}
            disabled={selectedSkills.size === 0}
            className="flex items-center gap-2 px-4 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={16} />
            添加到项目
          </button>
          <button
            onClick={addToGlobal}
            disabled={selectedSkills.size === 0}
            className="flex items-center gap-2 px- bg-accent text4 py-2-white rounded-lg hover:bg-accent/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={16} />
            添加到全局
          </button>
        </div>
      </div>

      {/* Skills 列表 */}
      <div className="bg-background-card rounded-lg">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400">
            加载中...
          </div>
        ) : currentSkills.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            暂无 Skills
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
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-xs text-slate-500">作者: {skill.author}</span>
                    {'stars' in skill && skill.stars && (
                      <span className="flex items-center gap-1 text-xs text-yellow-400">
                        <Star size={12} />
                        {skill.stars}
                      </span>
                    )}
                  </div>
                </div>

                {/* 删除按钮 */}
                <button
                  onClick={() => {
                    // 删除逻辑
                  }}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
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
