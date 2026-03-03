import { useState, useEffect, useCallback } from 'react'
import { Search, Download, Star, TrendingUp, Filter, ExternalLink, Trash2, Plus, Link as LinkIcon } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import type { MarketSkill } from '@/types'
import * as api from '@/api'

// 官方市场入口配置
const OFFICIAL_MARKETS = [
  {
    name: 'Skills.sh',
    description: 'Vercel 官方 Skills 市场 (83K+ skills)',
    url: 'https://skills.sh/',
    icon: '⚡'
  },
  {
    name: 'Skills.lc',
    description: '社区 Skills 目录 (160K+ skills)',
    url: 'https://skills.lc/skills',
    icon: '📦'
  },
  {
    name: 'GitHub Topics',
    description: 'GitHub 上的 Skills 主题',
    url: 'https://github.com/topics/skill',
    icon: '🐙'
  },
  {
    name: 'Killer Skills',
    description: 'AI Agent Skills 市场',
    url: 'https://killer-skills.com/',
    icon: '🔥'
  }
]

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
  const [savedLinks, setSavedLinks] = useState<Array<{ id: string; name: string; url: string }>>([])
  const [linkInput, setLinkInput] = useState('')
  const [linkNameInput, setLinkNameInput] = useState('')
  
  // 新增：混合搜索相关状态
  const [allSkills, setAllSkills] = useState<MarketSkill[]>([])
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const [sourceFilter, setSourceFilter] = useState<'all' | 'GitHub' | 'skills.sh'>('all')

  // 加载保存的链接
  useEffect(() => {
    loadSavedLinks()
  }, [])

  // 加载保存的链接
  const loadSavedLinks = async () => {
    try {
      const response = await api.getConfig()
      setSavedLinks(response.data.savedMarketLinks || [])
    } catch (error) {
      console.error('Load saved links error:', error)
    }
  }

  // 添加自定义链接
  const handleAddLink = async () => {
    if (!linkNameInput || !linkInput) {
      alert('请输入链接名称和 URL')
      return
    }

    try {
      const response = await api.saveMarketLink({ name: linkNameInput, url: linkInput })
      if (response.data.success) {
        setSavedLinks([...savedLinks, response.data.link])
        setLinkInput('')
        setLinkNameInput('')
        alert('链接添加成功！')
      }
    } catch (error) {
      alert('添加失败：' + (error as Error).message)
    }
  }

  // 删除链接
  const handleDeleteLink = async (id: string) => {
    try {
      const response = await api.deleteMarketLink(id)
      if (response.data.success) {
        setSavedLinks(savedLinks.filter(link => link.id !== id))
      }
    } catch (error) {
      alert('删除失败：' + (error as Error).message)
    }
  }

  // 打开链接
  const openLink = (url: string) => {
    window.open(url, '_blank')
  }

  // 官方市场跳转
  const openOfficialMarket = (url: string) => {
    window.open(url, '_blank')
  }

  // 搜索 Skills - 修改为并行搜索两个来源
  const handleSearch = useCallback(async () => {
    if (!searchKeyword.trim()) {
      setAllSkills([])
      setPage(1)
      return
    }

    setIsLoading(true)
    setPage(1)
    
    try {
      // 并行搜索 GitHub 和 skills.sh
      const [githubRes, skillsShRes] = await Promise.all([
        api.searchSkills(searchKeyword, 1),
        api.searchSkillsFromSkillsSh(searchKeyword, 20)
      ])
      
      // 合并结果，添加来源标记
      const githubSkills = (githubRes.data.items || []).map((s: any) => ({
        ...s,
        source: 'GitHub'
      }))
      
      const skillsShSkills = (skillsShRes.data.items || []).map((s: any) => ({
        ...s,
        source: 'skills.sh'
      }))
      
      const merged = [...githubSkills, ...skillsShSkills]
      
      // 按安装量/stars 排序
      merged.sort((a: any, b: any) => (b.downloads || b.stars || 0) - (a.downloads || a.stars || 0))
      
      setAllSkills(merged)
      setHasMore(githubRes.data.items?.length >= 20) // GitHub 有分页
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsLoading(false)
    }
  }, [searchKeyword, setIsLoading])

  // 监听搜索关键词变化自动搜索
  useEffect(() => {
    const debounce = setTimeout(() => {
      if (searchKeyword.trim()) {
        handleSearch()
      } else {
        setAllSkills([])
      }
    }, 300)
    
    return () => clearTimeout(debounce)
  }, [searchKeyword, handleSearch])

  // 加载更多（仅 GitHub 支持分页）
  const loadMore = async () => {
    if (!hasMore || !searchKeyword) return
    
    const nextPage = page + 1
    try {
      const response = await api.searchSkills(searchKeyword, nextPage)
      const moreSkills = (response.data.items || []).map((s: any) => ({
        ...s,
        source: 'GitHub'
      }))
      
      setAllSkills(prev => [...prev, ...moreSkills])
      setPage(nextPage)
      setHasMore(moreSkills.length >= 20)
    } catch (error) {
      console.error('Load more error:', error)
    }
  }

  // 应用来源过滤
  const filteredSkills = allSkills.filter(skill => {
    if (sourceFilter === 'all') return true
    return skill.source === sourceFilter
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

      {/* 官方市场入口 */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-3">官方市场入口</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {OFFICIAL_MARKETS.map((market) => (
            <button
              key={market.name}
              onClick={() => openOfficialMarket(market.url)}
              className="flex flex-col items-center p-4 bg-background-card rounded-lg border border-border hover:border-primary-light transition-colors text-center group"
            >
              <span className="text-3xl mb-2">{market.icon}</span>
              <h4 className="font-medium text-white group-hover:text-primary-light">{market.name}</h4>
              <p className="text-xs text-slate-400 mt-1">{market.description}</p>
              <ExternalLink size={14} className="mt-2 text-slate-500 group-hover:text-primary-light" />
            </button>
          ))}
        </div>
      </div>

      {/* 添加自定义链接 */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-3">我的 Skill 市场收藏</h3>
        
        {/* 添加链接输入框 */}
        <div className="bg-background-card rounded-lg p-4 mb-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-xs text-slate-400 block mb-1">链接名称</label>
              <input
                type="text"
                value={linkNameInput}
                onChange={(e) => setLinkNameInput(e.target.value)}
                placeholder="如：My Skills"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-white text-sm placeholder-slate-500 focus:border-primary-light focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-slate-400 block mb-1">Skill 市场 URL</label>
              <input
                type="url"
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                placeholder="如：https://github.com/user/skills"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-white text-sm placeholder-slate-500 focus:border-primary-light focus:outline-none"
              />
            </div>
            <button
              onClick={handleAddLink}
              className="px-4 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors flex items-center gap-2"
            >
              <Plus size={16} />
              添加
            </button>
          </div>
        </div>

        {/* 已保存链接列表 */}
        {savedLinks.length > 0 ? (
          <div className="bg-background-card rounded-lg p-4">
            <div className="space-y-2">
              {savedLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center justify-between p-3 bg-background rounded-lg border border-border"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <LinkIcon size={16} className="text-primary-light" />
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white hover:text-primary-light hover:underline"
                    >
                      {link.name}
                    </a>
                    <span className="text-xs text-slate-500 truncate">{link.url}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteLink(link.id)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                    title="删除"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-background-card rounded-lg p-8 text-center text-slate-400">
            <p>暂无收藏的 Skill 市场链接</p>
            <p className="text-sm mt-2">在上方添加常用的 Skill 市场 URL</p>
          </div>
        )}
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-background-card rounded-lg p-4 mb-6">
        <div className="flex flex-col gap-4">
          {/* 搜索框 */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索 Skills...（支持 GitHub 和 skills.sh）"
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

          {/* 来源过滤 */}
          {allSkills.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400">来源:</span>
              <button
                onClick={() => setSourceFilter('all')}
                className={`px-3 py-1 text-xs rounded-full transition-colors ${
                  sourceFilter === 'all'
                    ? 'bg-primary-light text-white'
                    : 'bg-background text-slate-400 hover:text-white'
                }`}
              >
                全部 ({allSkills.length})
              </button>
              <button
                onClick={() => setSourceFilter('GitHub')}
                className={`px-3 py-1 text-xs rounded-full transition-colors ${
                  sourceFilter === 'GitHub'
                    ? 'bg-primary-light text-white'
                    : 'bg-background text-slate-400 hover:text-white'
                }`}
              >
                GitHub ({allSkills.filter(s => s.source === 'GitHub').length})
              </button>
              <button
                onClick={() => setSourceFilter('skills.sh')}
                className={`px-3 py-1 text-xs rounded-full transition-colors ${
                  sourceFilter === 'skills.sh'
                    ? 'bg-purple-500/20 text-purple-400'
                    : 'bg-background text-slate-400 hover:text-white'
                }`}
              >
                skills.sh ({allSkills.filter(s => s.source === 'skills.sh').length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Skills 列表 */}
      <div className="grid gap-4">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400">
            加载中...
          </div>
        ) : filteredSkills.length === 0 && searchKeyword ? (
          <div className="p-8 text-center text-slate-400">
            未找到匹配的 Skills
          </div>
        ) : filteredSkills.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            输入关键词开始搜索 Skills
          </div>
        ) : (
          <>
            {filteredSkills.map((skill, index) => (
              <div
                key={skill.id}
                className="bg-background-card rounded-lg p-4 hover:border-primary-light border border-transparent transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* 标题行 */}
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold text-white">{skill.name}</span>
                      {/* 来源标签 */}
                      {skill.source && (
                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                          skill.source === 'GitHub'
                            ? 'bg-slate-500/20 text-slate-400'
                            : 'bg-purple-500/20 text-purple-400'
                        }`}>
                          {skill.source}
                        </span>
                      )}
                      {index < 3 && !searchKeyword && (
                        <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                          TOP {index + 1}
                        </span>
                      )}
                    </div>

                    {/* 描述 */}
                    <p className="text-sm text-slate-400 mt-2">{skill.description}</p>

                    {/* 标签 */}
                    <div className="flex gap-2 mt-3">
                      {skill.tags?.map(tag => (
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
                      <span>作者：{skill.author}</span>
                      {skill.stars ? (
                        <span className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-400" />
                          {skill.stars.toLocaleString()}
                        </span>
                      ) : null}
                      {skill.downloads ? (
                        <span className="flex items-center gap-1">
                          <TrendingUp size={12} className="text-green-400" />
                          {skill.downloads.toLocaleString()}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* 下载按钮 */}
                  <button
                    onClick={() => downloadSkill(skill)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-light text-white rounded-lg hover:bg-primary transition-colors"
                  >
                    <Download size={16} />
                    下载
                  </button>
                </div>
              </div>
            ))}

            {/* 加载更多 */}
            {hasMore && filteredSkills.length > 0 && (
              <div className="text-center py-4">
                <button
                  onClick={loadMore}
                  className="px-6 py-2 bg-background border border-border rounded-lg text-slate-400 hover:text-white hover:border-primary-light transition-colors"
                >
                  加载更多
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}