import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTheme } from './theme-context'
import { TooltipProvider } from './ui/tooltip'

const links = [
  { to: '/narrative', label: '001 / Narrative' },
  { to: '/dashboard', label: '002 / Dashboard' },
  { to: '/sectors', label: '003 / Sectors' },
  { to: '/seasonality', label: '004 / Seasonality' },
  { to: '/learn', label: '005 / Learn' },
]

export default function AppLayout() {
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()

  return (
    // TooltipProvider: har (i) tooltip ko iski zaroorat hai
    <TooltipProvider delayDuration={150}>
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 border-b-[3px] border-line bg-paper">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <NavLink to="/" className="font-display text-2xl tracking-tighter">
              NAS<span className="mx-[2px] text-cobalt">/</span>INSIGHTS
            </NavLink>
            <div className="flex flex-wrap items-center gap-2">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={({ isActive }) => `pill ${isActive ? 'is-active' : ''}`}>
                  {l.label}
                </NavLink>
              ))}
              <button type="button" onClick={toggle} className="pill" aria-label="Toggle theme">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </nav>
        </header>

        <main key={pathname} className="fade-in mx-auto w-full max-w-6xl flex-1 px-4 py-10">
          <Outlet />
        </main>

        <footer className="border-t-[3px] border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 font-mono text-xs uppercase tracking-wider text-muted">
            <span>NAS India · National Accounts Statistics (MoSPI)</span>
            <span>FastAPI · Postgres · GraphQL · Prophet · React</span>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  )
}
