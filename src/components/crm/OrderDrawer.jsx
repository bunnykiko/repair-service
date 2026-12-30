import { useEffect } from 'react'
import { X, User, Phone, Hammer, CalendarDays, Wallet, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useOrders, statusKeys } from '../../context/OrdersContext'
import { statuses } from '../../data/mockData'
import { money, deviceIcon, formatDate } from '../../utils/format'
import StatusBadge from './StatusBadge'

export default function OrderDrawer({ order, onClose }) {
  const { changeStatus } = useOrders()

  // Закрытие по клавише Esc
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const Icon = deviceIcon(order.type)
  const index = statusKeys.indexOf(order.status)
  const next = statusKeys[index + 1]

  const info = [
    { icon: User, label: 'Клиент', value: order.client },
    { icon: Phone, label: 'Телефон', value: order.phone },
    { icon: Hammer, label: 'Мастер', value: order.master },
    { icon: CalendarDays, label: 'Принят', value: formatDate(order.createdAt) },
    { icon: Wallet, label: 'Стоимость', value: money(order.price) },
  ]

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <aside className="absolute right-0 top-0 h-full w-full max-w-md animate-fade-up overflow-y-auto border-l border-line bg-card p-6 shadow-2xl shadow-black/60">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-accent">Заказ {order.id}</p>
            <div className="mt-2">
              <StatusBadge status={order.status} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Устройство */}
        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-bg/60 p-4">
          <span className="rounded-xl bg-accent/10 p-3 text-accent">
            <Icon size={24} />
          </span>
          <div>
            <p className="text-lg font-semibold">{order.device}</p>
            <p className="text-sm text-muted">{order.problem}</p>
          </div>
        </div>

        {/* Прогресс */}
        <div className="mt-6">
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
        <ul className="mt-6 space-y-4">
          {info.map(({ icon: InfoIcon, label, value }) => (
            <li key={label} className="flex items-center gap-3 text-sm">
              <span className="rounded-lg bg-white/5 p-2 text-muted">
                <InfoIcon size={16} />
              </span>
              <span className="w-24 shrink-0 text-muted">{label}</span>
              <span className="font-medium">{value}</span>
            </li>
          ))}
        </ul>

        {/* Смена статуса */}
        <div className="mt-8">
          <h3 className="font-semibold">Статус заказа</h3>

          {next ? (
            <button
              onClick={() => changeStatus(order.id, next)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
            >
              Следующий этап: {statuses[next].label}
              <ArrowRight size={16} />
            </button>
          ) : (
            <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-accent/10 py-3 text-sm text-accent">
              <CheckCircle2 size={16} />
              Заказ выдан клиенту
            </div>
          )}

          <p className="mt-4 text-xs text-muted">Или выберите статус вручную:</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {statusKeys.map((key) => (
              <button
                key={key}
                disabled={key === order.status}
                onClick={() => changeStatus(order.id, key)}
                className={`rounded-lg border px-3 py-2 text-xs transition ${
                  key === order.status
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line text-muted hover:border-accent/50 hover:text-white'
                }`}
              >
                {statuses[key].label}
              </button>
            ))}
          </div>
        </div>

        {/* История */}
        <div className="mt-8">
          <h3 className="font-semibold">История</h3>
          <ul className="mt-4 space-y-4">
            {[...order.history].reverse().map((h, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${
                    i === 0 ? 'bg-accent ring-accent/15' : 'bg-neutral-600 ring-white/5'
                  }`}
                />
                <div>
                  <p>{statuses[h.status].label}</p>
                  <p className="text-xs text-muted">{formatDate(h.time)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}