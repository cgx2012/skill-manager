import { useState, useEffect } from 'react'
import { Search, Download, Star, TrendingUp, Filter } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import type { MarketSkill } from '@/types'

export default function MarketPage() {
  const {
    marketSkills,
    setMarketSkills,
    searchKeyword,
    setSearchKeyword,
    isLoading,
    setIsLoading,
  } = useAppStore()

  const [sortBy, setSortBy] = useState<'trending' | 'stars' | 'downloads'>('trending')

  // 模拟加载市场 Skills
  useEffect(() => {
    setIsLoading(true)
    
    setTimeout(() => {
      const mockSkills: MarketSkill[] = [
        {
          id: '1',
          name: 'frontend-design',
          description: '生产级前端界面设计技能，包含组件设计、CSS 规范、响应式布局等',
          author: 'anthropics/skills',
          stars: 75700,
          downloads: 120000,
          tags: ['frontend', 'design', 'ui'],
          repoUrl: 'https://github.com/anthropics/skills',
        },
        {
          id: '2',
          name: 'code-review',
          description: '专业代码审查技能，涵盖正确性、可维护性、安全性检查',
          author: 'google-gemini/gemini-cli',
          stars: 92600,
          downloads: 250000,
          tags: ['code-review', 'best-practices'],
          repoUrl: 'https://github.com/google-gemini/gemini-cli',
        },
        {
          id: '3',
          name: 'searxng-local',
          description: '通过自托管 SearXNG 实例搜索网页，保护隐私的多引擎搜索',
          author: 'openclaw/skills',
          stars: 1500,
          downloads: 5000,
          tags: ['search', 'privacy', 'web'],
          repoUrl: 'https://github.com/openclaw/skills',
        },
        {
          id: '4',
          name: 'brainstorming',
          description: '高效头脑风暴技能，帮助在功能开发前理清需求和探索方案',
          author: 'everyinc/compound-engineering-plugin',
          stars: 9600,
          downloads: 15000,
          tags: ['productivity', 'planning'],
          repoUrl: 'https://github.com/everyinc/compound-engineering-plugin',
        },
        {
          id: '5',
          name: 'wacli',
          description: 'WA.dev CLI 工具封装，管理 WhatsApp Business API',
          author: 'openclaw',
          stars: 180193,
          downloads: 500000,
          tags: ['whatsapp', 'api', 'cli'],
          repoUrl: 'https://github.com/openclaw',
        },
        {
          id: '6',
          name: 'trello',
          description: 'Trello API 集成技能，自动化项目管理任务',
          author: 'openclaw',
          stars: 177098,
          downloads: 450000,
          tags: ['trello', 'api', 'productivity'],
          repoUrl: 'https://github.com/openclaw',
        },
      ]

      setMarketSkills(mockSkills)
      setIsLoading(false)
    }, 500)
  }, [])

  // 过滤和排序
  const filteredSkills = marketSkills
    .filter(skill => 
      skill.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      skill.tags.some(tag => tag.toLowerCase().includes(searchKeyword.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'stars':
          return b.stars - a.stars
        case 'downloads':
          return b.downloads - a.downloads
        default:
          return b.stars - a.stars // trending 默认按 stars
      }
    })

  // 下载 Skill
  const downloadSkill = (skill: MarketSkill) => {
    console.log('下载:', skill.name)
    alert(`正在下载 ${skill.name}...`)
  }

  return (
    <div className="p-6">
      {/* 页面标题 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Skill 市场</h2>
        <p className="text-slate-400 mt-1">浏览和发现官方渠道的 Skills</p>
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-background-card rounded-lg p-4 mb-6">
        <div className="flex gap-4">
          {/* 搜索框 */}
          <div className="flex-1 relative">
            <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索 Skills..."
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-white placeholder-slate-500 focus:border-primary-light focus:outline-none"
            />
          </div>

          {/* 排序 */}
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-4 py-2 bg-background border border-border rounded-lg text-white focus:border-primary-light focus:outline-none"
            >
              <option value="trending">🔥 热门</option>
              <option value="stars">⭐ Stars</option>
              <option value="downloads">📥 下载量</option>
            </select>
          </div>
        </div>
      </div>

      {/* Skills 列表 */}
      <div className="grid gap-4">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400">
            加载中...
          </div>
        ) : filteredSkills.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            未找到匹配的 Skills
          </div>
        ) : (
          filteredSkills.map((skill, index) => (
            <div
              key={skill.id}
              className="bg-background-card rounded-lg p-4 hover:border-primary-light border border-transparent transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* 标题行 */}
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-semibold text-white">{skill.name}</span>
                    {index < 3 && (
                      <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                        TOP {index + 1}
                      </span>
                    )}
                  </div>

                  {/* 描述 */}
                  <p className="text-sm text-slate-400 mt-2">{skill.description}</p>

                  {/* 标签 */}
                  <div className="flex gap-2 mt-3">
                    {skill.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-primary/20 text-primary-light text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* 元信息 */}
                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                    <span>作者: {skill.author}</span>
                    <span className="flex items-center gap-1">
                      <Star size={12} className="text-yellow-400" />
                      {skill.stars.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp size={12} className="text-green-400" />
                      {skill.downloads.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* 下载按钮 */}
                <button
                  onClick={() => downloadSkill(skill)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors ml-4"
                >
                  <Download size={16} />
                  下载
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
