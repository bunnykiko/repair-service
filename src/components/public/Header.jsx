import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Wrench, Phone, Menu, X, Lock } from 'lucide-react'
import { site, scrollToId } from '../../data/site'

const links = [
  { id: 'services', label: 'Услуги' },
  { id: 'prices', label: 'Цены' },
  { id: 'status', label: 'Статус ремонта' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'faq', label: 'Вопросы' },
  { id: 'contacts', label: 'Контакты' },
]

export default function Header() {
  const [open, setOpen] = useState(false)

  const go = (id) => {
    setOpen(false)
    // небольшая пауза, чтобы меню успело закрыться
    setTimeout(() => scrollToId(id), 50)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-black shadow-lg shadow-accent/30">
            <Wrench size={18} strokeWidth={2.4} />
          </span>
          <span className="text-lg font-bold">{site.name}</span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-card hover:text-white"
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${site.phoneLink}`}
            className="hidden items-center gap-2 rounded-xl border border-line bg-card px-3.5 py-2 text-sm font-medium transition hover:border-accent/50 sm:flex"
          >
            <Phone size={15} className="text-accent" />
            {site.phone}
          </a>
          <Link
            to="/crm/login"
            className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-muted transition hover:text-accent md:flex"
          >
            <Lock size={14} />
            Для сотрудников
          </Link>
          <button
            onClick={() => setOpen(!open)}
            aria-label="Меню"
            className="rounded-xl border border-line bg-card p-2.5 text-muted transition hover:text-accent lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="animate-fade-up border-t border-line bg-card px-4 py-3 lg:hidden">
          <div className="mx-auto grid max-w-6xl gap-1">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className="rounded-lg px-3 py-3 text-left text-sm transition hover:bg-bg hover:text-accent"
              >
                {l.label}
              </button>
            ))}
            <a
              href={`tel:${site.phoneLink}`}
              className="mt-1 flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-accent"
            >
              <Phone size={15} />
              {site.phone}
            </a>
            <Link
              to="/crm/login"
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm text-muted"
            >
              <Lock size={14} />
              Для сотрудников
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}