import { NavLink, useNavigate } from 'react-router-dom'
import {
  Wrench, LayoutDashboard, ClipboardList, CalendarDays,
  Users, Boxes, Wallet, Banknote, LifeBuoy, LogOut, Tag,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import Avatar from './Avatar'

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { orders } = useOrders()
  const navigate = useNavigate()

  // Сколько заказов в работе (для значка у пункта «Заказы»)
  const assigned = orders.filter((o) => o.master)
  const mine = user.role === 'director' ? assigned : assigned.filter((o) => o.master === user.name)
  const activeCount = mine.filter((o) => !['ready', 'done'].includes(o.status)).length

  const nav = [
    { to: '/crm', label: 'Дашборд', icon: LayoutDashboard, end: true },
    { to: '/crm/orders', label: 'Заказы', icon: ClipboardList, badge: activeCount },
    { to: '/crm/calendar', label: 'Календарь', icon: CalendarDays },
    { to: '/crm/stock', label: 'Склад', icon: Boxes },
    { to: '/crm/salary', label: 'Зарплата', icon: Banknote },
    { to: '/crm/employees', label: 'Сотрудники', icon: Users, only: 'director' },
    { to: '/crm/pricing', label: 'Прайс-лист', icon: Tag, only: 'director' },
    { to: '/crm/finance', label: 'Финансы', icon: Wallet, only: 'director' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/crm/login')
  }

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-card p-4 md:flex">
      {/* Логотип */}
      <div className="flex items-center gap-3 px-2 py-3 text-lg font-bold">
        <span className="rounded-xl bg-accent p-2 text-black shadow-lg shadow-accent/30">
          <Wrench size={18} />
        </span>
        <span>
          Тех<span className="text-accent">Мастер</span>
        </span>
      </div>

      {/* Меню */}
      <nav className="mt-6 flex flex-col gap-1">
        {nav
          .filter((i) => !i.only || i.only === user.role)
          .map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-accent font-semibold text-black shadow-lg shadow-accent/20'
                    : 'text-muted hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} />
                  <span className="flex-1">{label}</span>
                  {badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        isActive ? 'bg-black/20 text-black' : 'bg-white/10 text-neutral-300'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
      </nav>

      {/* Нижняя часть */}
      <div className="mt-auto space-y-3">
        <div className="relative overflow-hidden rounded-2xl border border-accent/30 bg-linear-to-br from-accent/20 to-transparent p-4">
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-accent/20 blur-2xl" />
          <LifeBuoy className="relative text-accent" size={22} />
          <p className="relative mt-2 text-sm font-semibold">Нужна помощь?</p>
          <p className="relative mt-0.5 text-xs text-muted">Напишите нам, ответим быстро</p>
          <button className="relative mt-3 w-full rounded-lg bg-accent py-2 text-sm font-semibold text-black transition hover:bg-accent-dark">
            Поддержка
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-line bg-bg/60 p-3">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted">{user.title}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Выйти"
            className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-white"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  )
}