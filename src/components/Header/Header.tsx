import { profile } from '../../content/portfolio'
import { Navigation, type NavigationProps } from '../Navigation/Navigation'
import { Signature } from '../Signature/Signature'
import './Header.css'

export function Header({ plainMark, ...navigation }: NavigationProps & { plainMark: boolean }) {
  return (
    <header className="site-header">
      <div className="header-inner page-width">
        <a className="brand" href="#top" aria-label={`${profile.name} home`}>
          <Signature plain={plainMark} />
        </a>
        <Navigation {...navigation} label="Main" />
      </div>
    </header>
  )
}
