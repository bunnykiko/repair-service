import { useState, useEffect } from 'react'
import { Search, CheckCircle2, SearchX, Clock } from 'lucide-react'
import { useOrders } from '../../context/OrdersContext'
import { statusSteps } from '../../data/site'

// "1031", "a-1031", " A-1031 " -> "A-1031"
const normalize = (value) => {
  const v = value.trim().toUpperCase().replace(/\s+/g, '')
  if (/^\d+$/.test(v)) return `A-${v}`
  return v
}

const formatDate = (d) => {
  if (!d) return '—'
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) {
    return new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
  }
  return d
}

export default function StatusCheck({ initial }) {
  const { orders } = useOrders()
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState(null)

  // Когда клиент только что оставил заявку, сразу показываем её статус
  useEffect(() => {
    if (initial) {
      setQuery(initial)
      setSearched(initial)
    }
  }, [initial])

  const order = searched ? orders.find((o) => o.id.toUpperCase() === searched) : null
  const currentIdx = order ? statusSteps.findIndex((s) => s.key === order.status) : -1
  const last = order?.history?.[order.history.length - 1]

  const submit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearched(normalize(query))
  }

  return (
    <section id="status" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold md:text-3xl">Статус вашего ремонта</h2>
        <p className="mt-2 text-muted">
          Введите номер заказа из квитанции, например <span className="text-accent">A-1031</span>.
        </p>
      </div>

      <form onSubmit={submit} className="mx-auto mt-8 flex max-w-xl gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Номер заказа"
            className="w-full rounded-xl border border-line bg-card py-3.5 pl-11 pr-4 outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-accent px-6 font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
        >
          Проверить
        </button>
      </form>

      {searched && !order && (
        <div className="mx-auto mt-6 flex max-w-xl animate-fade-up items-center gap-3 rounded-2xl border border-line bg-card p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <SearchX size={22} />
          </span>
          <div>
            <p className="font-medium">Заказ не найден</p>
            <p className="text-sm text-muted">Проверьте номер или позвоните нам — поможем.</p>
          </div>
        </div>
      )}

      {order && (
        <div className="mx-auto mt-6 max-w-xl animate-fade-up rounded-3xl border border-line bg-card p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">Заказ</p>
              <p className="text-2xl font-bold">{order.id}</p>
              <p className="mt-0.5 text-sm text-muted">{order.device}</p>
            </div>
            <span className="rounded-full bg-accent/15 px-3 py-1 text-sm font-medium text-accent">
              {statusSteps[currentIdx]?.label || 'В работе'}
            </span>
          </div>

          <ul className="mt-6 grid gap-0">
            {statusSteps.map((s, i) => {
              const done = i <= currentIdx
              const current = i === currentIdx
              return (
                <li key={s.key} className="relative flex items-center gap-3 pb-4 last:pb-0">
                  {i < statusSteps.length - 1 && (
                    <span
                      className={`absolute left-[13px] top-7 h-[calc(100%-1.5rem)] w-0.5 ${
                        i < currentIdx ? 'bg-accent' : 'bg-line'
                      }`}
                    />
                  )}
                  <span
                    className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs ${
                      done ? 'border-accent bg-accent text-black' : 'border-line bg-card text-muted'
                    } ${current ? 'ring-4 ring-accent/20' : ''}`}
                  >
                    {done ? <CheckCircle2 size={16} /> : i + 1}
                  </span>
                  <span className={`text-sm ${current ? 'font-semibold text-accent' : done ? '' : 'text-muted'}`}>
                    {s.label}
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="mt-6 grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Clock size={18} className="text-accent" />
              <div>
                <p className="text-xs text-muted">Срок готовности</p>
                <p className="text-sm font-medium">{formatDate(order.deadline)}</p>
              </div>
            </div>
            {last && (
              <div className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-accent" />
                <div>
                  <p className="text-xs text-muted">Последнее обновление</p>
                  <p className="text-sm font-medium">{last.time}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}