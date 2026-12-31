import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { About } from './components/About/About'
import { Contact } from './components/Contact/Contact'
import { Footer } from './components/Footer/Footer'
import { Header } from './components/Header/Header'
import { Hero } from './components/Hero/Hero'
import { ProjectList } from './components/ProjectList/ProjectList'
import { ProjectCursor } from './components/ProjectCursor/ProjectCursor'
import { profile } from './content/portfolio'

const intro = new URLSearchParams(location.search).get('intro')
const design = intro === 'type' || intro === 'studio' ? intro : 'signature'

export default function App() {
  const [isAbout, setIsAbout] = useState(location.hash === '#about')
  const [contactOpen, setContactOpen] = useState(false)

  useLayoutEffect(() => {
    // A new visit resets the keyhole and its scroll position together.
    if (location.hash === '#work' || location.hash === '#experience') {
      history.replaceState(history.state, '', location.pathname + location.search)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })

    function changePage() {
      // Restore the taller Work layout before the browser restores its scroll position.
      flushSync(() => {
        setIsAbout(location.hash === '#about')
        setContactOpen(false)
      })
    }

    window.addEventListener('popstate', changePage)
    return () => window.removeEventListener('popstate', changePage)
  }, [])

  useLayoutEffect(() => {
    document.title = isAbout ? `About — ${profile.name}` : `${profile.name} — Portfolio`
    if (isAbout) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('about')?.focus({ preventScroll: true })
    }
  }, [isAbout])

  const navigation = { isAbout, onContact: () => setContactOpen(true) }
  return (
    <>
      <div className="portfolio" id="top" data-intro={design}>
        <Header {...navigation} plainMark={design === 'type'} />
        <main>
          {/* Keep unlock and playback state while visiting About. */}
          <div hidden={isAbout}>
            <Hero design={design} />
            <ProjectList />
          </div>
          {isAbout && <About />}
        </main>
        <Footer {...navigation} />
      </div>
      {contactOpen && <Contact onClose={() => setContactOpen(false)} />}
      <ProjectCursor dialogOpen={contactOpen} />
    </>
  )
}
