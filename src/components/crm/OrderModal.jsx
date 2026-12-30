import { useEffect, useState } from 'react'
import {
  X, User, Phone, Hammer, CalendarDays, CalendarClock, Wallet,
  ArrowRight, CheckCircle2, ClipboardList, Wrench, History as HistoryIcon, Percent,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders, statusKeys } from '../../context/OrdersContext'
import { statuses } from '../../data/mockData'
import { money, deviceIcon, formatDate, formatDay, startOfDay } from '../../utils/format'
import { orderTotal, isFinished } from '../../utils/salary'
import StatusBadge from './StatusBadge'
import AssignBox from './AssignBox'
import RepairTab from './RepairTab'

const tabs = [
  { key: 'overview', label: 'Обзор', icon: ClipboardList },
  { key: 'repair', label: 'Ремонт', icon: Wrench },
  { key: 'history', label: 'История', icon: HistoryIcon },
]

// ---------- Вкладка «Обзор» ----------
function Overview({ order }) {
  const { user } = useAuth()
  const { changeStatus, setOrderDiscount } = useOrders()
  const isDirector = user.role === 'director'
  const discount = order.discount || 0

  const index = statusKeys.indexOf(order.status)
  const next = statusKeys[index + 1]
  const overdue = !isFinished(order) && order.deadline < startOfDay(Date.now())

  const info = [
    { icon: User, label: 'Клиент', value: order.client },
    { icon: Phone, label: 'Телефон', value: order.phone },
    { icon: Hammer, label: 'Мастер', value: order.master || 'Не назначен' },
    { icon: CalendarDays, label: 'Принят', value: formatDate(order.createdAt) },
    {
      icon: CalendarClock,
      label: 'Срок готовности',
      value: formatDay(order.deadline) + (overdue ? ' · просрочен' : ''),
      danger: overdue,
    },
    { icon: Wallet, label: 'Стоимость', value: money(orderTotal(order)) },
  ]

  return (
    <div className="space-y-5">
      {!order.master && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-4">
          <p className="mb-3 text-sm">Заказ ждёт мастера. Примите его в работу, чтобы указать ремонт.</p>
          <AssignBox order={order} />
        </div>
      )}

      {/* Прогресс */}
      <div>
        <div className="flex gap-1">
          {statusKeys.map((key, i) => (
            <span
              key={key}
              className={`h-1.5 flex-1 rounded-full ${i <= index ? 'bg-accent' : 'bg-white/10'}`}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          Этап {index + 1} из {statusKeys.length}
        </p>
      </div>

      {/* Данные */}
      <div className="grid gap-3 sm:grid-cols-2">
        {info.map(({ icon: Icon, label, value, danger }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-line bg-bg/60 p-3">
            <span className="rounded-lg bg-white/5 p-2 text-muted">
              <Icon size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-muted">{label}</p>
              <p className={`truncate text-sm font-medium ${danger ? 'text-red-400' : ''}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Скидка */}
      {isDirector ? (
        <div className="rounded-xl border border-line bg-bg/60 p-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Percent size={15} className="text-accent" />
            Скидка клиенту
          </div>
          <p className="mt-1 text-xs text-muted">
            Мастер сможет снизить цену ремонта не больше, чем на этот процент. Например, для постоянных
            клиентов.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[0, 5, 10, 15, 20].map((p) => (
              <button
                key={p}
                onClick={() => setOrderDiscount(order.id, p)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  discount === p
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-line text-muted hover:text-white'
                }`}
              >
                {p === 0 ? 'Без скидки' : p + '%'}
              </button>
            ))}
          </div>
        </div>
      ) : (
        discount > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/5 p-3 text-sm">
            <Percent size={15} className="text-accent" />
            Директор разрешил скидку клиенту до {discount}%
          </div>
        )
      )}

      {/* Статус */}
      <div>
        <h3 className="text-sm font-semibold">Статус заказа</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {next ? (
            <button
              onClick={() => changeStatus(order.id, next)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
            >
              {statuses[next].label}
              <ArrowRight size={16} />
            </button>
          ) : (
            <div className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent/10 px-4 py-2.5 text-sm text-accent">
              <CheckCircle2 size={16} />
              Заказ выдан клиенту
            </div>
          )}
          <select
            value={order.status}
            onChange={(e) => changeStatus(order.id, e.target.value)}
            className="rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            {statusKeys.map((key) => (
              <option key={key} value={key}>
                {statuses[key].label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

// ---------- Вкладка «История» ----------
function History({ order }) {
  return (
    <ul className="space-y-5">
      {[...order.history].reverse().map((h, i) => (
        <li key={i} className="flex gap-3 text-sm">
          <span
            className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${
              i === 0 ? 'bg-accent ring-accent/15' : 'bg-neutral-600 ring-white/5'
            }`}
          />
          <div>
            <p className="font-medium">{statuses[h.status].label}</p>
            <p className="text-xs text-muted">{formatDate(h.time)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

// ---------- Само окно ----------
export default function OrderModal() {
  const { orders, selectedId, closeOrder } = useOrders()
  const [tab, setTab] = useState('overview')
  const order = orders.find((o) => o.id === selectedId)

  // При открытии другого заказа возвращаемся на первую вкладку
  useEffect(() => {
    setTab('overview')
  }, [selectedId])

  // Закрытие по Esc
  useEffect(() => {
    if (!selectedId) return
    const onKey = (e) => e.key === 'Escape' && closeOrder()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId])

  if (!order) return null

  const Icon = deviceIcon(order.type)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && closeOrder()}
    >
      <div className="flex h-[min(660px,90vh)] w-full max-w-2xl animate-fade-up flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl shadow-black/60">
        {/* Шапка */}
        <div className="flex items-start gap-4 p-5 pb-4">
          <span className="rounded-xl bg-accent/10 p-3 text-accent">
            <Icon size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-bold">{order.device}</h2>
            <p className="truncate text-sm text-muted">
              <span className="font-semibold text-accent">{order.id}</span> · {order.problem}
            </p>
          </div>
          <StatusBadge status={order.status} />
          <button
            onClick={closeOrder}
            className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Вкладки */}
        <div className="flex gap-1 border-b border-line px-5">
          {tabs.map(({ key, label, icon: TabIcon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm transition ${
                tab === key
                  ? 'border-accent font-semibold text-accent'
                  : 'border-transparent text-muted hover:text-white'
              }`}
            >
              <TabIcon size={16} />
              {label}
              {key === 'repair' && order.works.length > 0 && (
                <span className="rounded-full bg-accent/15 px-1.5 text-xs text-accent">
                  {order.works.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Содержимое */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'overview' && <Overview order={order} />}
          {tab === 'repair' && <RepairTab order={order} />}
          {tab === 'history' && <History order={order} />}
        </div>
      </div>
    </div>
  )
}