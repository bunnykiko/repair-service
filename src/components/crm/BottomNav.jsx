import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Package,
  Wallet,
  Users,
  Tag,
  TrendingUp,
  MoreHorizontal,
  Plus,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'

const mainItems = [
  { to: '/crm', label: 'Дашборд', icon: LayoutDashboard, end: true },
  { to: '/crm/orders', label: 'Заказы', icon: ClipboardList, badge: true },
  { to: '/crm/calendar', label: 'Календарь', icon: CalendarDays },
  { to: '/crm/stock', label: 'Склад', icon: Package },
]

const salaryItem = { to: '/crm/salary', label: 'Зарплата', icon: Wallet }

// То, что директор видит в панели «Ещё»
const moreItems = [
  salaryItem,
  { to: '/crm/employees', label: 'Сотрудники', icon: Users },
  { to: '/crm/pricing', label: 'Прайс-лист', icon: Tag },
  { to: '/crm/finance', label: 'Финансы', icon: TrendingUp },
]

function Tab({ item, activeCount, onClick }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onClick}
      className="relative flex flex-1 flex-col items-center justify-center gap-1"
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent shadow-[0_0_10px] shadow-accent" />
          )}
          <span className="relative">
            <Icon
              size={22}
              strokeWidth={isActive ? 2.2 : 1.7}
              className={isActive ? 'text-accent' : 'text-muted'}
            />
            {item.badge && activeCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-black">
                {activeCount}
              </span>
            )}
          </span>
          <span
            className={`text-[10px] leading-none ${
              isActive ? 'font-semibold text-accent' : 'text-muted'
            }`}
          >
            {item.label}
          </span>
        </>
      )}
    </NavLink>
  )
}

export default function BottomNav() {
  const { user } = useAuth()
  const { orders, openNewOrder } = useOrders()
  const { pathname } = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)

  const isDirector = user?.role === 'director'
  const activeCount = orders.filter((o) => o.status !== 'ready' && o.status !== 'done').length
  const moreActive = moreItems.some((i) => pathname.startsWith(i.to))

  return (
    <div className="md:hidden">
      {/* Панель «Ещё» (директор) */}
      {isDirector && moreOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMoreOpen(false)}
          />
          <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 animate-fade-up rounded-2xl border border-line bg-card p-3 shadow-2xl shadow-black/70">
            <p className="px-2 pb-2 text-xs font-medium uppercase tracking-wide text-muted">
              Ещё
            </p>
            <div className="grid grid-cols-2 gap-2">
              {moreItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl border px-3 py-3 text-sm transition ${
                        isActive
                          ? 'border-accent/40 bg-accent/10 text-accent'
                          : 'border-line bg-bg text-white hover:border-accent/30'
                      }`
                    }
                  >
                    <Icon size={20} strokeWidth={1.7} />
                    {item.label}
                  </NavLink>
                )
              })}
            </div>
          </div>
        </>
      )}

      {/* Кнопка «Новый заказ» (только на телефоне, на широких экранах она в верхней панели) */}
      {!moreOpen && (
        <button
          onClick={openNewOrder}
          aria-label="Новый заказ"
          className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-black shadow-lg shadow-accent/30 transition active:scale-95 sm:hidden"
        >
          <Plus size={24} strokeWidth={2.4} />
        </button>
      )}

      {/* Сама панель */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="flex h-16 items-stretch">
          {mainItems.map((item) => (
            <Tab
              key={item.to}
              item={item}
              activeCount={activeCount}
              onClick={() => setMoreOpen(false)}
            />
          ))}

          {isDirector ? (
            <button
              onClick={() => setMoreOpen(!moreOpen)}
              className="relative flex flex-1 flex-col items-center justify-center gap-1"
            >
              {(moreActive || moreOpen) && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent shadow-[0_0_10px] shadow-accent" />
              )}
              <MoreHorizontal
                size={22}
                strokeWidth={moreActive || moreOpen ? 2.2 : 1.7}
                className={moreActive || moreOpen ? 'text-accent' : 'text-muted'}
              />
              <span
                className={`text-[10px] leading-none ${
                  moreActive || moreOpen ? 'font-semibold text-accent' : 'text-muted'
                }`}
              >
                Ещё
              </span>
            </button>
          ) : (
            <Tab item={salaryItem} activeCount={0} onClick={() => setMoreOpen(false)} />
          )}
        </div>
      </nav>
    </div>
  )
}