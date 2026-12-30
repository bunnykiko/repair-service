import { useEffect, useState } from 'react'
import {
  Search, Battery, Monitor, HardDrive, Plug, Package, Inbox,
  Plus, PackagePlus, Pencil, Trash2, X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { partTypes } from '../../data/shop'
import { money } from '../../utils/format'

const icons = {
  battery: Battery,
  screen: Monitor,
  ssd: HardDrive,
  connector: Plug,
  other: Package,
}

const inputClass =
  'w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20'

function availability(p) {
  if (p.qty === 0) return { label: 'Нет в наличии', cls: 'bg-red-500/15 text-red-400' }
  if (p.qty <= p.min) return { label: 'Заканчивается', cls: 'bg-amber-500/15 text-amber-400' }
  return { label: 'В наличии', cls: 'bg-accent/15 text-accent' }
}

const pad = (n) => String(n).padStart(2, '0')
const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const dateFromStr = (s) => new Date(s + 'T12:00:00').getTime()
const showDate = (t) =>
  new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

// ---------- Окно ----------
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-h-[90vh] w-full max-w-md animate-fade-up overflow-y-auto rounded-2xl border border-line bg-card p-5 shadow-2xl shadow-black/60">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ---------- Форма позиции (новая / правка) ----------
function ItemForm({ item, onSave, onClose }) {
  const [f, setF] = useState({
    name: item?.name ?? '',
    type: item?.type ?? 'battery',
    device: item?.device ?? '',
    qty: String(item?.qty ?? 0),
    min: String(item?.min ?? 1),
    cost: item ? String(item.cost) : '',
  })
  const [error, setError] = useState('')

  const set = (key) => (e) => {
    setF({ ...f, [key]: e.target.value })
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setError('Укажите название')
    if (f.cost === '' || Number(f.cost) < 0) return setError('Укажите закупочную цену')
    if (f.qty === '' || Number(f.qty) < 0) return setError('Остаток не может быть отрицательным')
    onSave({
      name: f.name.trim(),
      type: f.type,
      device: f.device.trim() || 'Универсальная',
      qty: Math.round(Number(f.qty)),
      min: Math.round(Number(f.min) || 0),
      cost: Math.round(Number(f.cost)),
    })
  }

  return (
    <Modal title={item ? 'Изменить позицию' : 'Новая позиция'} onClose={onClose}>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <label className="block">
          <span className="mb-1.5 block text-xs text-muted">Название</span>
          <input
            value={f.name}
            onChange={set('name')}
            placeholder="Например, Аккумулятор iPhone 13"
            className={inputClass}
            autoFocus
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs text-muted">Категория</span>
            <select value={f.type} onChange={set('type')} className={inputClass}>
              {Object.keys(partTypes).map((k) => (
                <option key={k} value={k}>
                  {partTypes[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs text-muted">Модель устройства</span>
            <input
              value={f.device}
              onChange={set('device')}
              placeholder="iPhone 13 или Универсальная"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs text-muted">Закупочная цена, ₽</span>
            <input type="number" min="0" value={f.cost} onChange={set('cost')} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs text-muted">Остаток, шт</span>
            <input type="number" min="0" value={f.qty} onChange={set('qty')} className={inputClass} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs text-muted">
              Порог «заканчивается» (когда остаток не больше этого числа)
            </span>
            <input type="number" min="0" value={f.min} onChange={set('min')} className={inputClass} />
          </label>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
          >
            {item ? 'Сохранить' : 'Добавить на склад'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line px-4 py-2.5 text-sm text-muted transition hover:text-white"
          >
            Отмена
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ---------- Форма прихода ----------
function ReceiptForm({ item, onSave, onClose }) {
  const [qty, setQty] = useState('1')
  const [date, setDate] = useState(todayStr())
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!(Number(qty) > 0)) return setError('Укажите, сколько штук пришло')
    if (!date) return setError('Укажите дату прихода')
    onSave(Math.round(Number(qty)), dateFromStr(date))
  }

  return (
    <Modal title="Приход товара" onClose={onClose}>
      <p className="mt-1 text-sm text-muted">{item.name}</p>
      <p className="text-xs text-muted">Сейчас на складе: {item.qty} шт</p>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs text-muted">Сколько пришло, шт</span>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => {
                setQty(e.target.value)
                setError('')
              }}
              className={inputClass}
              autoFocus
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs text-muted">Дата прихода</span>
            <input
              type="date"
              value={date}
              max={todayStr()}
              onChange={(e) => {
                setDate(e.target.value)
                setError('')
              }}
              className={inputClass}
            />
          </label>
        </div>

        <p className="text-sm">
          Будет на складе:{' '}
          <b className="text-accent">{item.qty + (Math.round(Number(qty)) > 0 ? Math.round(Number(qty)) : 0)} шт</b>
        </p>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
          >
            Оприходовать
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line px-4 py-2.5 text-sm text-muted transition hover:text-white"
          >
            Отмена
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ---------- Страница ----------
export default function Stock() {
  const { user } = useAuth()
  const { stock, addStockItem, updateStockItem, receiveStock, removeStockItem } = useOrders()
  const isDirector = user.role === 'director'

  const [type, setType] = useState('all')
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null) // { kind: 'new' | 'edit' | 'receipt', item }
  const [confirmId, setConfirmId] = useState(null)

  const q = query.trim().toLowerCase()
  const bySearch = stock.filter((p) => !q || (p.name + ' ' + p.device).toLowerCase().includes(q))
  const items = type === 'all' ? bySearch : bySearch.filter((p) => p.type === type)

  const low = stock.filter((p) => p.qty > 0 && p.qty <= p.min).length
  const out = stock.filter((p) => p.qty === 0).length

  const pills = [
    { key: 'all', label: 'Все', count: bySearch.length },
    ...Object.keys(partTypes).map((key) => ({
      key,
      label: partTypes[key],
      count: bySearch.filter((p) => p.type === key).length,
    })),
  ]

  const summary = [
    { label: 'Позиций', value: stock.length, cls: 'text-white' },
    { label: 'Всего штук', value: stock.reduce((s, p) => s + p.qty, 0), cls: 'text-white' },
    { label: 'Заканчивается', value: low, cls: 'text-amber-400' },
    { label: 'Нет в наличии', value: out, cls: 'text-red-400' },
  ]

  const close = () => setDialog(null)

  return (
    <div className="animate-fade-up space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Склад</h1>
          <p className="text-sm text-muted">
            {isDirector
              ? 'Остатки уменьшаются сами, когда мастер добавляет запчасть в ремонт. Приход оформляете вы'
              : 'Остатки обновляются сами, когда мастер добавляет запчасть в ремонт'}
          </p>
        </div>
        {isDirector && (
          <button
            onClick={() => setDialog({ kind: 'new' })}
            className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
          >
            <Plus size={16} />
            Новая позиция
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-card p-5">
            <p className="text-sm text-muted">{s.label}</p>
            <p className={`mt-2 text-2xl font-bold ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Название или модель устройства..."
          className="w-full rounded-xl border border-line bg-card py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {pills.map((p) => (
          <button
            key={p.key}
            onClick={() => setType(p.key)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition ${
              type === p.key
                ? 'border-accent bg-accent font-semibold text-black'
                : 'border-line bg-card text-muted hover:border-accent/50 hover:text-white'
            }`}
          >
            {p.label} · {p.count}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-card py-16 text-center">
          <span className="rounded-full bg-accent/10 p-4 text-accent">
            <Inbox size={28} />
          </span>
          <p className="mt-3 font-medium">Ничего не найдено</p>
          <p className="text-sm text-muted">Попробуйте изменить поиск</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((p) => {
            const Icon = icons[p.type] || Package
            const a = availability(p)
            const asking = confirmId === p.id
            return (
              <li
                key={p.id}
                className="rounded-2xl border border-line bg-card p-4 transition hover:border-accent/40"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <span className="rounded-xl bg-accent/10 p-3 text-accent">
                    <Icon size={20} />
                  </span>
                  <div className="min-w-[200px] flex-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted">
                      {partTypes[p.type]} · {p.device}
                    </p>
                    {isDirector && (
                      <p className="mt-0.5 text-xs text-muted">
                        {p.lastIncoming
                          ? `Последний приход: ${showDate(p.lastIncoming.date)} · +${p.lastIncoming.qty} шт`
                          : 'Приходов не было'}
                      </p>
                    )}
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${a.cls}`}>
                    {a.label}
                  </span>
                  <div className="w-20 text-right">
                    <p className="text-lg font-bold">{p.qty}</p>
                    <p className="text-xs text-muted">шт</p>
                  </div>
                  <div className="w-24 text-right">
                    <p className="font-semibold">{money(p.cost)}</p>
                    <p className="text-xs text-muted">закупка</p>
                  </div>

                  {isDirector && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setDialog({ kind: 'receipt', item: p })}
                        className="flex items-center gap-1.5 rounded-xl border border-accent/40 px-3 py-2 text-sm text-accent transition hover:bg-accent/10"
                      >
                        <PackagePlus size={15} />
                        Приход
                      </button>
                      <button
                        onClick={() => setDialog({ kind: 'edit', item: p })}
                        title="Изменить"
                        className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-white"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => setConfirmId(asking ? null : p.id)}
                        title="Удалить"
                        className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>

                {asking && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm">
                    <span className="flex-1">
                      Удалить позицию «{p.name}»? Уже выполненные заказы не изменятся.
                    </span>
                    <button
                      onClick={() => {
                        removeStockItem(p.id)
                        setConfirmId(null)
                      }}
                      className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
                    >
                      Да, удалить
                    </button>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="rounded-lg border border-line px-3 py-1.5 text-xs text-muted transition hover:text-white"
                    >
                      Отмена
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {dialog?.kind === 'new' && (
        <ItemForm
          onClose={close}
          onSave={(data) => {
            addStockItem(data)
            close()
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <ItemForm
          item={dialog.item}
          onClose={close}
          onSave={(data) => {
            updateStockItem(dialog.item.id, data)
            close()
          }}
        />
      )}
      {dialog?.kind === 'receipt' && (
        <ReceiptForm
          item={dialog.item}
          onClose={close}
          onSave={(qty, date) => {
            receiveStock(dialog.item.id, qty, date)
            close()
          }}
        />
      )}
    </div>
  )
}