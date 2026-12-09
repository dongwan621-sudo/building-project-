import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Box,
  Home,
  Image,
  LayoutGrid,
  MessageSquare,
  ScanLine,
} from 'lucide-react'
import { useProject } from '../context/ProjectContext'

const NAV = [
  { to: '/', label: '首页', icon: Home, step: 'home' },
  { to: '/scan', label: '扫房', icon: ScanLine, step: 'scan' },
  { to: '/floorplan', label: '平面', icon: LayoutGrid, step: 'floorplan' },
  { to: '/space', label: '三维', icon: Box, step: 'space3d' },
  { to: '/studio', label: '效果', icon: MessageSquare, step: 'studio' },
] as const

export function Layout() {
  const { pathname } = useLocation()
  const { project } = useProject()
  const hideNav =
    pathname === '/' ||
    pathname.startsWith('/renders') ||
    pathname.startsWith('/materials')

  return (
    <div className={`app-shell ${hideNav ? 'no-nav' : ''}`}>
      <Outlet />
      {!hideNav && (
        <nav className="bottom-nav" aria-label="主导航">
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
        <NavLink to="/renders" className="floating-gallery" aria-label="效果图库">
          <Image size={18} />
          <span>{project.renders.length}</span>
        </NavLink>
      )}
      <style>{`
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
