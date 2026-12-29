import { useState } from 'react'
import { Footer } from './components/Footer/Footer'
import { Header } from './components/Header/Header'
import { Hero } from './components/Hero/Hero'
import { Profile } from './components/Profile/Profile'
import { ProjectList } from './components/ProjectList/ProjectList'
import { ProjectCursor } from './components/ProjectCursor/ProjectCursor'
import type { ProfilePage } from './content/portfolio'

export default function App() {
  const [page, setPage] = useState<ProfilePage | null>(null)

  return (
    <>
      <div className="portfolio" id="top">
        <Header onSelect={setPage} />
        <main>
          <Hero />
          <ProjectList />
        </main>
        <Footer />
      </div>
      {page && <Profile page={page} onClose={() => setPage(null)} />}
      <ProjectCursor dialogOpen={page !== null} />
    </>
  )
}
