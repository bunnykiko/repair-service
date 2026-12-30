import { useState } from 'react'
import { ChevronLeft, ChevronRight, AlertTriangle, CalendarCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { deviceIcon, startOfDay, dayKey } from '../../utils/format'
import { isFinished } from '../../utils/salary'
import StatusBadge from '../../components/crm/StatusBadge'

const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export default function Calendar() {
  const { user } = useAuth()
  const { orders, openOrder } = useOrders()
  const isDirector = user.role === 'director'

  const todayStart = startOfDay(Date.now())
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [selected, setSelected] = useState(todayStart)

  const list = isDirector ? orders : orders.filter((o) => o.master === user.name)

  // Группируем заказы по дню срока готовности
  const byDay = {}
  list.forEach((o) => {
    const k = dayKey(o.deadline)
    if (!byDay[k]) byDay[k] = []
    byDay[k].push(o)
  })

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ]

  const shiftMonth = (n) => setCursor(new Date(year, month + n, 1))

  const chipClass = (o) =>
    isFinished(o)
      ? 'bg-white/10 text-neutral-400'
      : o.deadline < todayStart
        ? 'bg-red-500/20 text-red-300'
        : 'bg-accent/20 text-accent'

  const dayOrders = byDay[dayKey(selected)] || []
  const overdue = list.filter((o) => !isFinished(o) && o.deadline < todayStart)

  return (
    <div className="animate-fade-up space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Календарь</h1>
        <p className="text-sm text-muted">Сроки готовности заказов</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* СЕТКА */}
        <div className="rounded-2xl border border-line bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold capitalize">
              {cursor.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => shiftMonth(-1)}
                className="rounded-lg border border-line p-2 text-muted transition hover:border-accent hover:text-accent"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => {
                  const d = new Date()
                  setCursor(new Date(d.getFullYear(), d.getMonth(), 1))
                  setSelected(todayStart)
                }}
                className="rounded-lg border border-line px-3 text-xs text-muted transition hover:border-accent hover:text-accent"
              >
                Сегодня
              </button>
              <button
                onClick={() => shiftMonth(1)}
                className="rounded-lg border border-line p-2 text-muted transition hover:border-accent hover:text-accent"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs text-muted">
            {weekDays.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {cells.map((date, i) => {
              if (!date) return <div key={i} />
              const ts = startOfDay(date)
              const items = byDay[dayKey(date)] || []
              const isToday = ts === todayStart
              const isSelected = ts === selected

              return (
                <button
                  key={i}
                  onClick={() => setSelected(ts)}
                  className={`min-h-[72px] rounded-xl border p-1.5 text-left transition sm:min-h-[92px] sm:p-2 ${
                    isSelected
                      ? 'border-accent bg-accent/10'
                      : 'border-line bg-bg/40 hover:border-accent/40'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                      isToday ? 'bg-accent font-bold text-black' : 'text-neutral-300'
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  <div className="mt-1 space-y-1">
                    {items.slice(0, 2).map((o) => (
                      <span
                        key={o.id}
                        className={`block truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${chipClass(o)}`}
                      >
                        {o.id}
                      </span>
                    ))}
                    {items.length > 2 && (
                      <span className="block text-[10px] text-muted">ещё {items.length - 2}</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded bg-accent/40" /> В работе
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded bg-red-500/40" /> Просрочен
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded bg-white/20" /> Готов / выдан
            </span>
          </div>
        </div>

        {/* ПРАВАЯ ПАНЕЛЬ */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-card p-5">
            <h2 className="font-semibold capitalize">
              {new Date(selected).toLocaleDateString('ru-RU', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </h2>
            <p className="text-xs text-muted">Срок готовности в этот день</p>

            {dayOrders.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="rounded-full bg-accent/10 p-3 text-accent">
                  <CalendarCheck size={22} />
                </span>
                <p className="mt-2 text-sm text-muted">В этот день сроков нет</p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {dayOrders.map((o) => {
                  const Icon = deviceIcon(o.type)
                  return (
                    <li key={o.id}>
                      <button
                        onClick={() => openOrder(o.id)}
                        className="flex w-full items-center gap-3 rounded-xl border border-line bg-bg/60 p-3 text-left transition hover:border-accent/40"
                      >
                        <span className="rounded-lg bg-accent/10 p-2 text-accent">
                          <Icon size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{o.device}</p>
                          <p className="text-xs text-muted">
                            {o.id} · {o.client}
                          </p>
                        </div>
                        <StatusBadge status={o.status} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {overdue.length > 0 && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5">
              <h2 className="flex items-center gap-2 font-semibold text-red-300">
                <AlertTriangle size={16} />
                Просрочены · {overdue.length}
              </h2>
              <ul className="mt-3 space-y-2">
                {overdue.map((o) => (
                  <li key={o.id}>
                    <button
                      onClick={() => openOrder(o.id)}
                      className="flex w-full items-center justify-between rounded-lg bg-bg/60 px-3 py-2 text-left text-sm transition hover:bg-white/5"
                    >
                      <span>
                        {o.device} <span className="text-xs text-muted">{o.id}</span>
                      </span>
                      <span className="text-xs text-red-300">
                        {new Date(o.deadline).toLocaleDateString('ru-RU', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}