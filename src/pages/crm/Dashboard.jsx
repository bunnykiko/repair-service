import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardList, Hammer, PackageCheck, Wallet, Plus,
  Inbox, Wrench, CalendarClock,
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { revenue, activity, statuses } from '../../data/mockData'
import { masters } from '../../data/team'
import { salaryPercent } from '../../data/shop'
import { money, deviceIcon, formatDay, startOfDay } from '../../utils/format'
import { orderTotal, orderSalary, isFinished, inPeriod } from '../../utils/salary'
import StatusBadge from '../../components/crm/StatusBadge'
import Avatar from '../../components/crm/Avatar'

// Количество заказов по дням (для переключателя на графике)
const ordersPerDay = [6, 8, 5, 10, 12, 11, 4]
const chartData = revenue.map((d, i) => ({ ...d, count: ordersPerDay[i] }))

// Цвета иконок в карточках статистики
const tones = {
  green: 'bg-accent/15 text-accent',
  sky: 'bg-sky-500/15 text-sky-400',
  amber: 'bg-amber-500/15 text-amber-400',
  violet: 'bg-violet-500/15 text-violet-400',
}

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return 'Доброй ночи'
  if (h < 12) return 'Доброе утро'
  if (h < 18) return 'Добрый день'
  return 'Добрый вечер'
}

export default function Dashboard() {
  const { user } = useAuth()
  const { orders, openNewOrder, openOrder } = useOrders()
  const isDirector = user.role === 'director'
  const [metric, setMetric] = useState('value')
  const [filter, setFilter] = useState('all')

  // Мастер видит только свои заказы, директор — все
  const myOrders = isDirector ? orders : orders.filter((o) => o.master === user.name)
  const requests = orders.filter((o) => !o.master).length

  const isActive = (o) => !isFinished(o)
  const newToday = myOrders.filter((o) => o.today).length
  const inWork = myOrders.filter(isActive).length
  const ready = myOrders.filter((o) => o.status === 'ready').length
  const weekRevenue = revenue.reduce((sum, d) => sum + d.value, 0)
  const myEarnings = myOrders
    .filter((o) => isFinished(o) && inPeriod(o))
    .reduce((sum, o) => sum + orderSalary(o), 0)

  const stats = [
    { label: 'Новых сегодня', value: newToday, icon: ClipboardList, tone: 'green', hint: '+2 к вчера' },
    { label: 'В работе', value: inWork, icon: Hammer, tone: 'sky', hint: 'сейчас на столах' },
    { label: 'Готово к выдаче', value: ready, icon: PackageCheck, tone: 'amber', hint: 'ждут клиентов' },
    {
      label: isDirector ? 'Выручка за неделю' : 'Моя зарплата, 30 дней',
      value: money(isDirector ? weekRevenue : myEarnings),
      icon: Wallet,
      tone: 'violet',
      hint: isDirector ? '+12% к прошлой неделе' : `${salaryPercent}% от остатка`,
    },
  ]

  // Полоски по статусам (для мастера)
  const statusCounts = Object.keys(statuses).map((key) => ({
    key,
    label: statuses[key].label,
    bar: statuses[key].bar,
    count: myOrders.filter((o) => o.status === key).length,
  }))
  const maxCount = Math.max(...statusCounts.map((s) => s.count), 1)

  // Ближайшие сроки (для мастера)
  const upcoming = myOrders
    .filter(isActive)
    .sort((a, b) => a.deadline - b.deadline)
    .slice(0, 4)
  const todayStart = startOfDay(Date.now())

  // Фильтр списка заказов
  const filters = [
    { key: 'all', label: 'Все', count: myOrders.length },
    { key: 'work', label: 'В работе', count: inWork },
    { key: 'ready', label: 'Готовы', count: ready },
  ]
  const filtered = myOrders.filter((o) => {
    if (filter === 'work') return isActive(o)
    if (filter === 'ready') return o.status === 'ready'
    return true
  })

  const today = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="animate-fade-up space-y-4">
      {/* ПРИВЕТСТВИЕ */}
      <section className="relative overflow-hidden rounded-2xl border border-accent/30 bg-linear-to-br from-accent/25 via-accent/5 to-transparent p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
        <Wrench
          className="pointer-events-none absolute -bottom-8 right-8 hidden text-accent/10 md:block"
          size={190}
        />
        <div className="relative max-w-xl">
          <p className="text-sm capitalize text-accent">{today}</p>
          <h1 className="mt-1 text-2xl font-bold md:text-3xl">
            {greeting()}, {user.name.split(' ')[0]}!
          </h1>
          <p className="mt-2 text-sm text-neutral-300">
            Новых заказов сегодня: <b className="text-white">{newToday}</b>. Готово к выдаче:{' '}
            <b className="text-white">{ready}</b>.
            {requests > 0 && (
              <>
                {' '}
                Заявок ждут мастера: <b className="text-white">{requests}</b>.
              </>
            )}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={openNewOrder}
              className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/30 transition hover:bg-accent-dark"
            >
              <Plus size={16} />
              Новый заказ
            </button>
            <Link
              to="/crm/orders"
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm transition hover:border-accent hover:text-accent"
            >
              {requests > 0 ? 'Принять заявки' : 'Все заказы'}
            </Link>
          </div>
        </div>
      </section>

      {/* КАРТОЧКИ СТАТИСТИКИ */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone, hint }) => (
          <div
            key={label}
            className="rounded-2xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-accent/40"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{label}</p>
              <span className={`rounded-xl p-2.5 ${tones[tone]}`}>
                <Icon size={18} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold">{value}</p>
            <p className="mt-1 text-xs text-muted">{hint}</p>
          </div>
        ))}
      </div>

      {/* ГРАФИК / СТАТУСЫ + АКТИВНОСТЬ */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-card p-5 lg:col-span-2">
          {isDirector ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">Динамика за неделю</h2>
                  <p className="mt-1 text-2xl font-bold text-accent">
                    {metric === 'value'
                      ? money(weekRevenue)
                      : `${ordersPerDay.reduce((a, b) => a + b, 0)} заказов`}
                  </p>
                </div>
                <div className="flex rounded-full border border-line bg-bg p-1 text-xs">
                  {[
                    ['value', 'Выручка'],
                    ['count', 'Заказы'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setMetric(key)}
                      className={`rounded-full px-4 py-1.5 transition ${
                        metric === key
                          ? 'bg-accent font-semibold text-black'
                          : 'text-muted hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22c55e" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#262626" vertical={false} />
                    <XAxis dataKey="day" stroke="#8a8a8a" tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#8a8a8a"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => (metric === 'value' ? `${v / 1000}к` : v)}
                    />
                    <Tooltip
                      cursor={{ stroke: '#22c55e', strokeOpacity: 0.3 }}
                      contentStyle={{
                        background: '#141414',
                        border: '1px solid #262626',
                        borderRadius: 12,
                      }}
                      formatter={(v) =>
                        metric === 'value' ? [money(v), 'Выручка'] : [v, 'Заказов']
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey={metric}
                      stroke="#22c55e"
                      strokeWidth={2.5}
                      fill="url(#greenFill)"
                      activeDot={{ r: 5, fill: '#22c55e', stroke: '#0a0a0a', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-semibold">Мои заказы по статусам</h2>
              <div className="mt-5 space-y-4">
                {statusCounts.map((s) => (
                  <div key={s.key} className="flex items-center gap-3 text-sm">
                    <span className="w-32 shrink-0 text-muted">{s.label}</span>
                    <div className="h-2.5 flex-1 rounded-full bg-white/5">
                      <div
                        className={`h-2.5 rounded-full transition-all ${s.bar}`}
                        style={{ width: `${(s.count / maxCount) * 100}%` }}
                      />
                    </div>
                    <span className="w-4 text-right font-medium">{s.count}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-card p-5">
          <h2 className="font-semibold">Активность</h2>
          <ul className="mt-5 space-y-5">
            {activity.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent ring-4 ring-accent/15" />
                <div>
                  <p>{a.text}</p>
                  <p className="mt-0.5 text-xs text-muted">{a.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ЗАКАЗЫ + МАСТЕРА / СРОКИ */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">Заказы</h2>
            <div className="flex gap-1 rounded-full border border-line bg-bg p-1 text-xs">
              {filters.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-3 py-1.5 transition ${
                    filter === f.key
                      ? 'bg-accent font-semibold text-black'
                      : 'text-muted hover:text-white'
                  }`}
                >
                  {f.label} · {f.count}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <span className="rounded-full bg-accent/10 p-4 text-accent">
                <Inbox size={28} />
              </span>
              <p className="mt-3 font-medium">Заказов пока нет</p>
              <p className="text-sm text-muted">В этой категории пусто</p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {filtered.slice(0, 6).map((o) => {
                const Icon = deviceIcon(o.type)
                return (
                  <li key={o.id}>
                    <button
                      onClick={() => openOrder(o.id)}
                      className="flex w-full flex-wrap items-center gap-4 rounded-xl border border-line bg-bg/60 p-4 text-left transition hover:border-accent/40"
                    >
                      <span className="rounded-xl bg-accent/10 p-3 text-accent">
                        <Icon size={20} />
                      </span>
                      <div className="min-w-[160px] flex-1">
                        <p className="font-medium">
                          {o.device}
                          <span className="ml-2 text-xs font-normal text-accent">{o.id}</span>
                        </p>
                        <p className="text-sm text-muted">
                          {o.problem} · {o.client}
                        </p>
                      </div>
                      {isDirector && (
                        <div className="flex items-center gap-2 text-sm text-muted">
                          <Avatar name={o.master} size="sm" />
                          <span className="hidden xl:inline">
                            {o.master ? o.master.split(' ')[0] : 'Не назначен'}
                          </span>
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
        </div>

        {isDirector ? (
          <div className="rounded-2xl border border-line bg-card p-5">
            <h2 className="font-semibold">Загрузка мастеров</h2>
            <ul className="mt-5 space-y-5">
              {masters.map((m) => {
                const count = orders.filter((o) => o.master === m.name && isActive(o)).length
                return (
                  <li key={m.id} className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar name={m.name} />
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card ${
                          m.online ? 'bg-accent' : 'bg-neutral-600'
                        }`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-sm">
                        <p className="truncate font-medium">{m.name}</p>
                        <p className="text-muted">{count}/5</p>
                      </div>
                      <p className="text-xs text-muted">{m.role}</p>
                      <div className="mt-2 h-1.5 rounded-full bg-white/5">
                        <div
                          className="h-1.5 rounded-full bg-accent"
                          style={{ width: `${Math.min(count / 5, 1) * 100}%` }}
                        />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : (
          <div className="rounded-2xl border border-line bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Ближайшие сроки</h2>
              <Link to="/crm/calendar" className="text-xs text-accent hover:underline">
                Календарь
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">Активных заказов нет</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {upcoming.map((o) => {
                  const late = o.deadline < todayStart
                  return (
                    <li key={o.id}>
                      <button
                        onClick={() => openOrder(o.id)}
                        className="flex w-full items-center gap-3 rounded-xl border border-line bg-bg/60 p-3 text-left transition hover:border-accent/40"
                      >
                        <span
                          className={`rounded-lg p-2 ${
                            late ? 'bg-red-500/15 text-red-400' : 'bg-accent/10 text-accent'
                          }`}
                        >
                          <CalendarClock size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{o.device}</p>
                          <p className="text-xs text-muted">{o.id}</p>
                        </div>
                        <span className={`text-xs ${late ? 'text-red-400' : 'text-muted'}`}>
                          {late ? 'просрочен · ' : 'до '}
                          {formatDay(o.deadline)}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}