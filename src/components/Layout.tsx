import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Box,
  Home,
  Image,
  LayoutGrid,
  MessageSquare,
  ScanLine,
} from 'lucide-react'
import { LanguagePicker } from './LanguagePicker'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'

export function Layout() {
  const { pathname } = useLocation()
  const { project } = useProject()
  const { t, languageChosen } = useLocale()
  const hideNav =
    pathname === '/' ||
    pathname.startsWith('/renders') ||
    pathname.startsWith('/materials')

  const NAV = [
    { to: '/', label: t('nav.home'), icon: Home, step: 'home' },
    { to: '/scan', label: t('nav.scan'), icon: ScanLine, step: 'scan' },
    { to: '/floorplan', label: t('nav.floorplan'), icon: LayoutGrid, step: 'floorplan' },
    { to: '/space', label: t('nav.space'), icon: Box, step: 'space3d' },
    { to: '/studio', label: t('nav.studio'), icon: MessageSquare, step: 'studio' },
  ] as const

  return (
    <div className={`app-shell ${hideNav ? 'no-nav' : ''}`}>
      {languageChosen && pathname !== '/' && (
        <div className="lang-bar">
          <LanguagePicker mode="compact" />
        </div>
      )}
      <Outlet />
      {!hideNav && (
        <nav className="bottom-nav" aria-label="main">
          {NAV.map((item) => {
            const Icon = item.icon
            const needsScan =
              item.step !== 'home' &&
              item.step !== 'scan' &&
              !project.scanComplete
            return (
              <NavLink
                key={item.to}
                to={needsScan ? '/scan' : item.to}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
                end={item.to === '/'}
              >
                <Icon strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      )}
      {pathname.startsWith('/studio') && (
        <NavLink to="/renders" className="floating-gallery" aria-label={t('nav.gallery')}>
          <Image size={18} />
          <span>{project.renders.length}</span>
        </NavLink>
      )}
      <style>{`
        .lang-bar {
          position: sticky;
          top: 0;
          z-index: 40;
          display: flex;
          justify-content: flex-end;
          padding: 10px 18px 0;
          background: linear-gradient(180deg, rgba(231,225,213,.92), transparent);
        }
        .floating-gallery {
          position: fixed;
          right: max(16px, calc(50% - 224px));
          bottom: calc(var(--nav-h) + var(--safe-b) + 16px);
          z-index: 45;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px;
          border-radius: 999px;
          background: var(--ink);
          color: var(--paper-2);
          box-shadow: var(--shadow);
          font-size: 0.85rem;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}
