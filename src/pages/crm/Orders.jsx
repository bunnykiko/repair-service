import { useState } from 'react'
import { Plus, Search, List, LayoutGrid, Inbox, BellRing } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders, statusKeys } from '../../context/OrdersContext'
import { statuses } from '../../data/mockData'
import { masters } from '../../data/team'
import { money, deviceIcon, formatDate } from '../../utils/format'
import { orderTotal } from '../../utils/salary'
import StatusBadge from '../../components/crm/StatusBadge'
import Avatar from '../../components/crm/Avatar'
import AssignBox from '../../components/crm/AssignBox'

export default function Orders() {
  const { user } = useAuth()
  const { orders, openNewOrder, openOrder } = useOrders()
  const isDirector = user.role === 'director'

  const [view, setView] = useState('list')
  const [status, setStatus] = useState('all')
  const [master, setMaster] = useState('all')
  const [query, setQuery] = useState('')

  // Новые заявки, которые ещё никто не принял
  const requests = orders.filter((o) => !o.master)

  // Заказы в работе: мастер видит только свои, директор все назначенные
  const base = orders.filter((o) => o.master && (isDirector || o.master === user.name))

  // Поиск и фильтр по мастеру
  const q = query.trim().toLowerCase()
  const visible = base.filter((o) => {
    if (master !== 'all' && o.master !== master) return false
    if (q) {
      const text = [o.id, o.client, o.device, o.problem, o.phone].join(' ').toLowerCase()
      if (!text.includes(q)) return false
    }
    return true
  })

  // Фильтр по статусу (для режима «Список»)
  const listItems = status === 'all' ? visible : visible.filter((o) => o.status === status)

  const pills = [
    { key: 'all', label: 'Все', count: visible.length },
    ...statusKeys.map((key) => ({
      key,
      label: statuses[key].label,
      count: visible.filter((o) => o.status === key).length,
    })),
  ]

  return (
    <div className="animate-fade-up space-y-4">
      {/* ЗАГОЛОВОК */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Заказы</h1>
          <p className="text-sm text-muted">
            {isDirector ? 'Все заказы сервиса' : 'Ваши заказы'} · {base.length}
          </p>
        </div>
        <button
          onClick={openNewOrder}
          className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
        >
          <Plus size={16} />
          Новый заказ
        </button>
      </div>

      {/* НОВЫЕ ЗАЯВКИ */}
      {requests.length > 0 && (
        <section className="rounded-2xl border border-accent/30 bg-accent/5 p-4">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-accent/15 p-2 text-accent">
              <BellRing size={16} />
            </span>
            <h2 className="font-semibold">Новые заявки</h2>
            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-black">
              {requests.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">
            {isDirector
              ? 'Заявки без мастера. Назначьте исполнителя.'
              : 'Заявки без мастера. Нажмите «Принять в работу», и заказ закрепится за вами.'}
          </p>

          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {requests.map((o) => {
              const Icon = deviceIcon(o.type)
              return (
                <li
                  key={o.id}
                  onClick={() => openOrder(o.id)}
                  className="cursor-pointer rounded-xl border border-line bg-card p-4 transition hover:border-accent/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-accent/10 p-2.5 text-accent">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {o.device}
                        <span className="ml-2 text-xs font-normal text-accent">{o.id}</span>
                      </p>
                      <p className="truncate text-sm text-muted">{o.problem}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted">
                    {o.client} · {o.phone} · {formatDate(o.createdAt)}
                  </p>
                  <div className="mt-3">
                    <AssignBox order={o} />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* ПАНЕЛЬ ИНСТРУМЕНТОВ */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Номер, клиент, устройство..."
            className="w-full rounded-xl border border-line bg-card py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>

        {isDirector && (
          <select
            value={master}
            onChange={(e) => setMaster(e.target.value)}
            className="rounded-xl border border-line bg-card px-3 py-2.5 text-sm outline-none transition focus:border-accent"
          >
            <option value="all">Все мастера</option>
            {masters.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        )}

        <div className="ml-auto flex rounded-full border border-line bg-card p-1 text-xs">
          {[
            ['list', 'Список', List],
            ['board', 'Доска', LayoutGrid],
          ].map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 transition ${
                view === key ? 'bg-accent font-semibold text-black' : 'text-muted hover:text-white'
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ============ РЕЖИМ «СПИСОК» ============ */}
      {view === 'list' && (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {pills.map((p) => (
              <button
                key={p.key}
                onClick={() => setStatus(p.key)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition ${
                  status === p.key
                    ? 'border-accent bg-accent font-semibold text-black'
                    : 'border-line bg-card text-muted hover:border-accent/50 hover:text-white'
                }`}
              >
                {p.label} · {p.count}
              </button>
            ))}
          </div>

          {listItems.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-line bg-card py-16 text-center">
              <span className="rounded-full bg-accent/10 p-4 text-accent">
                <Inbox size={28} />
              </span>
              <p className="mt-3 font-medium">Ничего не найдено</p>
              <p className="text-sm text-muted">Попробуйте изменить фильтры или поиск</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {listItems.map((o) => {
                const Icon = deviceIcon(o.type)
                return (
                  <li key={o.id}>
                    <button
                      onClick={() => openOrder(o.id)}
                      className="flex w-full flex-wrap items-center gap-4 rounded-2xl border border-line bg-card p-4 text-left transition hover:border-accent/40"
                    >
                      <span className="rounded-xl bg-accent/10 p-3 text-accent">
                        <Icon size={20} />
                      </span>
                      <div className="min-w-[180px] flex-1">
                        <p className="font-medium">
                          {o.device}
                          <span className="ml-2 text-xs font-normal text-accent">{o.id}</span>
                        </p>
                        <p className="text-sm text-muted">{o.problem}</p>
                      </div>
                      <div className="hidden min-w-[140px] text-sm md:block">
                        <p>{o.client}</p>
                        <p className="text-xs text-muted">{formatDate(o.createdAt)}</p>
                      </div>
                      {isDirector && (
                        <div className="flex items-center gap-2 text-sm text-muted">
                          <Avatar name={o.master} size="sm" />
                          <span className="hidden xl:inline">{o.master.split(' ')[0]}</span>
                        </div>
                      )}
                      <StatusBadge status={o.status} />
                      <p className="w-24 text-right font-semibold">{money(orderTotal(o))}</p>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}

      {/* ============ РЕЖИМ «ДОСКА» ============ */}
      {view === 'board' && (
        <div className="flex items-start gap-4 overflow-x-auto pb-4">
          {statusKeys.map((key) => {
            const column = visible.filter((o) => o.status === key)
            return (
              <div
                key={key}
                className="w-72 shrink-0 rounded-2xl border border-line bg-card p-3"
              >
                <div className="flex items-center justify-between px-2 py-1">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <span className={`h-2.5 w-2.5 rounded-full ${statuses[key].bar}`} />
                    {statuses[key].label}
                  </div>
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted">
                    {column.length}
                  </span>
                </div>

                <div className="mt-3 space-y-3">
                  {column.map((o) => {
                    const Icon = deviceIcon(o.type)
                    return (
                      <button
                        key={o.id}
                        onClick={() => openOrder(o.id)}
                        className="block w-full rounded-xl border border-line bg-bg/60 p-3 text-left transition hover:border-accent/40"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-accent">{o.id}</span>
                          <Icon size={16} className="text-muted" />
                        </div>
                        <p className="mt-2 text-sm font-medium">{o.device}</p>
                        <p className="text-xs text-muted">{o.problem}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-muted">
                            {isDirector && <Avatar name={o.master} size="sm" />}
                            {o.client.split(' ')[0]}
                          </div>
                          <span className="text-sm font-semibold">{money(orderTotal(o))}</span>
                        </div>
                      </button>
                    )
                  })}
                  {column.length === 0 && (
                    <p className="py-6 text-center text-xs text-muted">Пусто</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}