import { useState } from 'react'
import Sidebar from './components/Sidebar'
import ProjectPage from './pages/ProjectPage'
import LocalLibraryPage from './pages/LocalLibraryPage'
import MarketPage from './pages/MarketPage'

type Page = 'project' | 'library' | 'market'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('project')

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
