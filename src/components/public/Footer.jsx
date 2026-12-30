import { Link } from 'react-router-dom'
import { Phone, MapPin, Clock, Mail, Wrench } from 'lucide-react'
import { site } from '../../data/site'

const items = [
  { icon: Phone, title: 'Телефон', value: site.phone, href: `tel:${site.phoneLink}` },
  { icon: MapPin, title: 'Адрес', value: site.address },
  { icon: Clock, title: 'Режим работы', value: site.hours },
  { icon: Mail, title: 'Почта', value: site.email, href: `mailto:${site.email}` },
]

export default function Footer() {
  return (
    <footer id="contacts" className="scroll-mt-20 border-t border-line bg-card/40">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold md:text-3xl">Контакты</h2>
        <p className="mt-2 text-muted">Приходите или звоните — мы всегда на связи.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => {
            const Icon = it.icon
            const content = (
              <>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <p className="mt-4 text-xs uppercase tracking-wide text-muted">{it.title}</p>
                <p className="mt-1 text-sm font-medium">{it.value}</p>
              </>
            )
            return it.href ? (
              <a
                key={it.title}
                href={it.href}
                className="rounded-2xl border border-line bg-card p-5 transition hover:border-accent/40"
              >
                {content}
              </a>
            ) : (
              <div key={it.title} className="rounded-2xl border border-line bg-card p-5">
                {content}
              </div>
            )
          })}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-black">
              <Wrench size={14} strokeWidth={2.4} />
            </span>
            <span>© {new Date().getFullYear()} {site.name}. {site.tagline}.</span>
          </div>
          <Link to="/crm/login" className="transition hover:text-accent">
            Вход для сотрудников
          </Link>
        </div>
      </div>
    </footer>
  )
}