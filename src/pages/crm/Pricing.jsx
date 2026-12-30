import { useState } from 'react'
import { Plus, Trash2, ChevronDown, Search, ShieldAlert, Tag, Smartphone } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePrices } from '../../context/PricesContext'
import { partTypes } from '../../data/shop'

const inputClass =
  'w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20'

const partLabel = (t) =>
  !t ? 'Без запчасти' : t === 'any' ? 'Любая запчасть со склада' : 'Запчасть: ' + partTypes[t]

function PriceInput({ value, placeholder, onChange }) {
  return (
    <div className="relative w-36">
      <input
        type="number"
        min="0"
        value={value}
        placeholder={placeholder}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-bg py-2 pl-3 pr-8 text-right text-sm font-semibold outline-none transition placeholder:font-normal placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
        ₽
      </span>
    </div>
  )
}

// Строки с ремонтами и ценами
function RepairRows({ repairs, values, basePrices, onChange, onRemove }) {
  const [asking, setAsking] = useState(null)

  return (
    <div className="border-t border-line/60">
      {repairs.length === 0 && (
        <p className="px-4 py-6 text-center text-sm text-muted">Ремонтов пока нет</p>
      )}
      {repairs.map((r, i) => (
        <div key={r.id} className={i > 0 ? 'border-t border-line/40' : ''}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            <div className="min-w-[160px] flex-1">
              <p className="text-sm">{r.title}</p>
              <p className="text-xs text-muted">{partLabel(r.partType)}</p>
            </div>
            <PriceInput
              value={values[r.id] ?? ''}
              placeholder={
                basePrices
                  ? basePrices[r.id] !== undefined
                    ? 'общая ' + basePrices[r.id]
                    : 'не задана'
                  : '0'
              }
              onChange={(v) => onChange(r.id, v)}
            />
            {onRemove && (
              <button
                onClick={() => setAsking(asking === r.id ? null : r.id)}
                title="Удалить ремонт"
                className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          {asking === r.id && (
            <div className="mx-4 mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm">
              <span className="flex-1">
                Удалить «{r.title}» отовсюду, включая цены у всех моделей? Старые заказы не изменятся.
              </span>
              <button
                onClick={() => {
                  onRemove(r.id)
                  setAsking(null)
                }}
                className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
              >
                Да, удалить
              </button>
              <button
                onClick={() => setAsking(null)}
                className="rounded-lg border border-line px-3 py-1.5 text-xs text-muted transition hover:text-white"
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// Форма «добавить ремонт»
function AddRepairForm({ title, onSubmit }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [partType, setPartType] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const err = onSubmit(name, price, partType)
    setError(err)
    if (!err) {
      setName('')
      setPrice('')
      setPartType('')
    }
  }

  return (
    <form onSubmit={submit} className="border-t border-line/60 bg-bg/40 p-4">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Plus size={15} className="text-accent" />
        {title}
      </p>
      <div className="grid gap-3 sm:grid-cols-[1fr_130px_1fr]">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
          placeholder="Название, например Замена задней крышки"
          className={inputClass}
        />
        <input
          type="number"
          min="0"
          value={price}
          onChange={(e) => {
            setPrice(e.target.value)
            setError('')
          }}
          placeholder="Цена, ₽"
          className={inputClass}
        />
        <select value={partType} onChange={(e) => setPartType(e.target.value)} className={inputClass}>
          <option value="">Запчасть не нужна</option>
          {Object.keys(partTypes).map((k) => (
            <option key={k} value={k}>
              Запчасть: {partTypes[k]}
            </option>
          ))}
          <option value="any">Любая запчасть со склада</option>
        </select>
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      <button
        type="submit"
        className="mt-3 flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
      >
        <Plus size={15} />
        Добавить ремонт
      </button>
    </form>
  )
}

export default function Pricing() {
  const { user } = useAuth()
  const {
    prices, setBasePrice, addRepair, addRepairToModel, removeRepair,
    addModel, removeModel, setModelPrice,
  } = usePrices()

  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null) // id раскрытой карточки
  const [confirm, setConfirm] = useState(null)

  if (user.role !== 'director') {
    return (
      <div className="animate-fade-up flex flex-col items-center rounded-2xl border border-line bg-card py-16 text-center">
        <span className="rounded-full bg-amber-500/10 p-4 text-amber-400">
          <ShieldAlert size={28} />
        </span>
        <p className="mt-3 font-medium">Раздел доступен только директору</p>
      </div>
    )
  }

  const q = query.trim().toLowerCase()
  const models = prices.models.filter((m) => !q || m.name.toLowerCase().includes(q))
  const total = prices.repairs.length

  const submit = (e) => {
    e.preventDefault()
    const err = addModel(name)
    setError(err)
    if (!err) {
      setName('')
      setTimeout(() => setOpen('last'), 0)
    }
  }

  const lastId = prices.models.length > 0 ? prices.models[prices.models.length - 1].id : null
  const isOpen = (id) => open === id || (open === 'last' && id === lastId)
  const toggle = (id) => setOpen(isOpen(id) ? null : id)

  return (
    <div className="animate-fade-up space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Прайс-лист</h1>
        <p className="text-sm text-muted">
          Цены на ремонт по моделям. Мастер видит цену автоматически, когда выбирает ремонт в заказе
        </p>
      </div>

      {/* ДОБАВИТЬ МОДЕЛЬ */}
      <form onSubmit={submit} className="rounded-2xl border border-line bg-card p-4">
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-[220px] flex-1">
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="Новая модель, например iPhone 13"
              className={inputClass}
            />
            {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
          >
            <Plus size={16} />
            Добавить модель
          </button>
        </div>
      </form>

      {/* ПОИСК */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти модель..."
          className="w-full rounded-xl border border-line bg-card py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
      </div>

      {/* МОДЕЛИ */}
      <div className="space-y-3">
        {models.map((m) => {
          const filled = Object.keys(m.prices).length
          const asking = confirm === m.id
          return (
            <div key={m.id} className="overflow-hidden rounded-2xl border border-line bg-card">
              <div className="flex items-center gap-3 p-4">
                <button
                  onClick={() => toggle(m.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="rounded-xl bg-accent/10 p-3 text-accent">
                    <Smartphone size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{m.name}</p>
                    <p className="text-xs text-muted">
                      Своя цена задана для {filled} из {total} ремонтов
                    </p>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`text-muted transition ${isOpen(m.id) ? 'rotate-180' : ''}`}
                  />
                </button>
                <button
                  onClick={() => setConfirm(asking ? null : m.id)}
                  title="Удалить модель"
                  className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {asking && (
                <div className="mx-4 mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm">
                  <span className="flex-1">Удалить модель «{m.name}» из прайса?</span>
                  <button
                    onClick={() => {
                      removeModel(m.id)
                      setConfirm(null)
                    }}
                    className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
                  >
                    Да, удалить
                  </button>
                  <button
                    onClick={() => setConfirm(null)}
                    className="rounded-lg border border-line px-3 py-1.5 text-xs text-muted transition hover:text-white"
                  >
                    Отмена
                  </button>
                </div>
              )}

              {isOpen(m.id) && (
                <>
                  <RepairRows
                    repairs={prices.repairs}
                    values={m.prices}
                    basePrices={prices.base}
                    onChange={(repairId, v) => setModelPrice(m.id, repairId, v)}
                  />
                  <AddRepairForm
                    title={`Добавить ремонт для ${m.name}`}
                    onSubmit={(n, price, partType) => addRepairToModel(m.id, n, price, partType)}
                  />
                </>
              )}
            </div>
          )
        })}

        {models.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line py-8 text-center text-sm text-muted">
            {q ? 'Такой модели нет в прайсе' : 'Моделей пока нет. Добавьте первую выше.'}
          </p>
        )}

        {/* ОБЩИЙ ПРАЙС */}
        <div className="overflow-hidden rounded-2xl border border-accent/30 bg-card">
          <button
            onClick={() => toggle('base')}
            className="flex w-full items-center gap-3 p-4 text-left"
          >
            <span className="rounded-xl bg-accent/10 p-3 text-accent">
              <Tag size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">Все остальные модели (общий прайс)</p>
              <p className="text-xs text-muted">
                Эти цены берутся, если для модели не задана своя. Здесь же можно удалить ремонт совсем
              </p>
            </div>
            <ChevronDown
              size={18}
              className={`text-muted transition ${open === 'base' ? 'rotate-180' : ''}`}
            />
          </button>
          {open === 'base' && (
            <>
              <RepairRows
                repairs={prices.repairs}
                values={prices.base}
                onChange={(repairId, v) => setBasePrice(repairId, v)}
                onRemove={removeRepair}
              />
              <AddRepairForm
                title="Добавить ремонт для всех моделей"
                onSubmit={(n, price, partType) => addRepair(n, price, partType)}
              />
            </>
          )}
        </div>
      </div>

      <p className="text-xs text-muted">
        Подсказка: пустое поле у модели означает «взять общую цену» (она написана серым в самом поле).
        Если общей цены нет («не задана»), этот ремонт мастер увидит только у тех моделей, где цена
        указана. Название модели ищется внутри названия устройства в заказе, поэтому «iPhone 12»
        подойдёт и для «Apple iPhone 12 128GB».
      </p>
    </div>
  )
}