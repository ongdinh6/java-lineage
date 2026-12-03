import { Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { t, type Lang } from '../content'
import { ui, useLang } from '../i18n'
import { writeText } from '../store'

const nav = [
  { to: '/tree', label: ui.tree },
  { to: '/roadmap', label: ui.roadmap },
  { to: '/articles', label: ui.articles },
  { to: '/middle', label: ui.middle },
  { to: '/interview', label: ui.interview },
]

export function Header() {
  const { lang, setLang, tr } = useLang()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  const links = nav.map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      className={({ isActive }) =>
        `flex min-h-11 items-center whitespace-nowrap rounded-md px-3 font-medium hover:text-accent ${
          isActive ? 'text-accent underline decoration-2 underline-offset-8' : 'text-muted'
        }`
      }
    >
      {tr(item.label)}
    </NavLink>
  ))

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-4 sm:gap-4 sm:px-6">
        <Link to="/" className="mr-auto whitespace-nowrap font-hand text-accent sm:text-lg">
          {tr(ui.brand)}
        </Link>
        <nav className="hidden items-center lg:flex" aria-label={tr(t('Chính', 'Main'))}>
          {links}
        </nav>
        <div className="flex rounded-md border border-line" role="group" aria-label={tr(t('Ngôn ngữ', 'Language'))}>
          {(['vi', 'en'] as Lang[]).map((code) => (
            <button
              key={code}
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              aria-label={code === 'vi' ? 'Tiếng Việt' : 'English'}
              className={`h-10 w-11 rounded-[5px] text-sm font-semibold ${
                lang === code ? 'bg-accent text-on-accent' : 'text-muted hover:text-ink'
              }`}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <ThemeToggle />
        <button
          className="grid size-11 place-items-center lg:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={tr(open ? t('Đóng menu', 'Close menu') : t('Mở menu', 'Open menu'))}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="border-t border-line px-1 py-2 sm:px-3 lg:hidden" aria-label={tr(t('Chính', 'Main'))}>
          {links}
        </nav>
      )}
    </header>
  )
}

function ThemeToggle() {
  const { tr } = useLang()
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const next = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      className="grid size-11 place-items-center rounded-md text-muted hover:text-ink"
      aria-label={tr(next === 'dark' ? t('Chuyển sang bảng đen', 'Switch to chalkboard') : t('Chuyển sang giấy trắng', 'Switch to paper'))}
      onClick={() => {
        document.documentElement.dataset.theme = next
        writeText('theme', next)
        setTheme(next)
      }}
    >
      {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}

export function Footer() {
  const { tr } = useLang()
  return (
    <footer className="mt-20 border-t border-line">
      <p className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted sm:px-6">
        {tr(
          t(
            'Tiến độ và kết quả phỏng vấn thử được lưu trên trình duyệt này. Xóa dữ liệu trình duyệt sẽ làm mất chúng.',
            'Your progress and mock interview results are saved in this browser. Clearing browser data removes them.',
          ),
        )}
      </p>
    </footer>
  )
}
