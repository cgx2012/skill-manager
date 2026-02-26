import { FolderOpen, Library, Store, Settings } from 'lucide-react'

type Page = 'project' | 'library' | 'market'

interface SidebarProps {
  currentPage: Page
  onNavigate: (page: Page) => void
}

const menuItems = [
  { id: 'project' as Page, label: '项目 Skills', icon: FolderOpen },
  { id: 'library' as Page, label: '本地库', icon: Library },
  { id: 'market' as Page, label: 'Skill 市场', icon: Store },
]

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-60 bg-background-card border-r border-border flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="text-primary-light">⚡</span>
          Skill Manager
        </h1>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 p-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                isActive
                  ? 'bg-primary text-white'
                  : 'text-slate-400 hover:bg-background hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* 底部设置 */}
      <div className="p-4 border-t border-border">
        <button className="w-full flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-white rounded-lg hover:bg-background transition-colors">
          <Settings size={20} />
          <span className="text-sm">设置</span>
        </button>
      </div>
    </aside>
  )
}
