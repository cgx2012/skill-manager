import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import ProjectPage from './pages/ProjectPage'
import LocalLibraryPage from './pages/LocalLibraryPage'
import MarketPage from './pages/MarketPage'
import { useAppStore } from './stores/appStore'

type Page = 'project' | 'library' | 'market'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('project')
  const loadConfig = useAppStore((state) => state.loadConfig)
  
  // 应用启动时加载配置
  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 overflow-auto">
        {currentPage === 'project' && <ProjectPage />}
        {currentPage === 'library' && <LocalLibraryPage />}
        {currentPage === 'market' && <MarketPage />}
      </main>
    </div>
  )
}

export default App
