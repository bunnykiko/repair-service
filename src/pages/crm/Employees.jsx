import { useState } from 'react'
import { Minus, Plus, ShieldAlert, RotateCcw, UserPlus, Trash2, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { useRates } from '../../context/RatesContext'
import { usePrices } from '../../context/PricesContext'
import { masters } from '../../data/team'
import { salaryPercent } from '../../data/shop'
import { money } from '../../utils/format'
import { orderSalary, isFinished, inMonth, monthNames } from '../../utils/salary'

function PercentField({ value, onChange }) {
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-bg">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        className="rounded-l-xl px-3 py-2 text-muted transition hover:text-white"
        aria-label="Меньше"
      >
        <Minus size={14} />
      </button>
      <input
        type="number"
        min={0}
        max={100}
        value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(e.target.value)}
        className="w-12 bg-transparent py-2 text-center font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <span className="pr-1 text-muted">%</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="rounded-r-xl px-3 py-2 text-muted transition hover:text-white"
        aria-label="Больше"
      >
        <Plus size={14} />
      </button>
    </div>
  )
}

const initials = (name) =>
  name.split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase()

export default function Employees() {
  const { user } = useAuth()
  const { orders } = useOrders()
  const {
    rates, setMasterPercent, setRepairRate, clearRepairRate, resetRepairRates,
    addMaster, removeMaster,
  } = useRates()
  const { prices } = usePrices()

  const [newName, setNewName] = useState('')
  const [newPercent, setNewPercent] = useState(salaryPercent)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(null) // имя мастера, которого собираются удалить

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

  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()

  // виды ремонта из прайс-листа
  const titles = [...new Set(prices.repairs.map((r) => r.title).filter(Boolean))]
  const hasRates = Object.keys(rates.repairs).length > 0

  const submit = (e) => {
    e.preventDefault()
    const err = addMaster(newName, newPercent)
    setError(err)
    if (!err) {
      setNewName('')
      setNewPercent(salaryPercent)
    }
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Сотрудники</h1>
        <p className="text-sm text-muted">
          Процент мастера и особые проценты за отдельные виды ремонта
        </p>
      </div>

      {/* МАСТЕРА */}
      <section>
        <h2 className="mb-3 font-semibold">Мастера и их процент</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {masters.map((mst) => {
            const percent = rates.masters[mst.name] ?? salaryPercent
            const mine = orders.filter((o) => o.master === mst.name)
            const active = mine.filter((o) => !isFinished(o)).length
            const done = mine.filter((o) => isFinished(o) && inMonth(o, y, m))
            const earned = done.reduce((s, o) => s + orderSalary(o, rates), 0)
            const asking = confirm === mst.name

            return (
              <div key={mst.id} className="rounded-2xl border border-line bg-card p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 font-bold text-accent">
                    {initials(mst.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{mst.name}</p>
                    <p className="text-xs text-muted">Мастер</p>
                  </div>
                  <button
                    onClick={() => setConfirm(asking ? null : mst.name)}
                    title="Удалить сотрудника"
                    className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {asking && (
                  <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm">
                    {active > 0 ? (
                      <>
                        <p className="text-red-300">
                          Нельзя удалить: у мастера {active} заказ(ов) в работе.
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Сначала доведите их до статуса «Готов к выдаче».
                        </p>
                        <button
                          onClick={() => setConfirm(null)}
                          className="mt-2 text-xs text-muted underline hover:text-white"
                        >
                          Понятно
                        </button>
                      </>
                    ) : (
                      <>
                        <p>Удалить сотрудника {mst.name}?</p>
                        <p className="mt-1 text-xs text-muted">
                          Его выполненные заказы и зарплата в истории останутся.
                        </p>
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => {
                              removeMaster(mst.name)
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
                      </>
                    )}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-muted">Личный процент</p>
                  <PercentField value={percent} onChange={(v) => setMasterPercent(mst.name, v)} />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[20, 25, 30, 35, 40, 50].map((p) => (
                    <button
                      key={p}
                      onClick={() => setMasterPercent(mst.name, p)}
                      className={`rounded-full border px-2.5 py-1 text-xs transition ${
                        percent === p
                          ? 'border-accent bg-accent/15 text-accent'
                          : 'border-line text-muted hover:text-white'
                      }`}
                    >
                      {p}%
                    </button>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                  <div>
                    <p className="text-xs text-muted">В работе</p>
                    <p className="font-semibold">{active}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">{monthNames[m]}</p>
                    <p className="font-semibold text-accent">{money(earned)}</p>
                  </div>
                </div>
              </div>
            )
          })}

          {/* ДОБАВИТЬ СОТРУДНИКА */}
          <form
            onSubmit={submit}
            className="rounded-2xl border border-dashed border-line bg-card/50 p-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-muted">
                <UserPlus size={20} />
              </span>
              <p className="font-medium">Новый сотрудник</p>
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs text-muted">Имя и фамилия</span>
              <input
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value)
                  setError('')
                }}
                placeholder="Например, Сергей Волков"
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </label>

            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm text-muted">Личный процент</p>
              <PercentField
                value={newPercent}
                onChange={(v) => setNewPercent(Math.min(100, Math.max(0, Number(v) || 0)))}
              />
            </div>

            {error && <p className="mt-3 text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
            >
              <Plus size={16} />
              Добавить сотрудника
            </button>
          </form>
        </div>
      </section>

      {/* ПРОЦЕНТ ЗА ВИДЫ РЕМОНТА */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Процент за виды ремонта</h2>
            <p className="text-sm text-muted">
              Если задан, то за этот ремонт все мастера получают именно его. Если не задан,
              считается личный процент мастера. Список ремонтов берётся из раздела «Прайс-лист».
            </p>
          </div>
          {hasRates && (
            <button
              onClick={resetRepairRates}
              className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-muted transition hover:text-white"
            >
              <RotateCcw size={14} /> Сбросить все
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-card">
          {titles.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-muted">
              Ремонтов пока нет. Добавьте их в разделе «Прайс-лист».
            </p>
          )}
          {titles.map((title, i) => {
            const rate = rates.repairs[title]
            const isSet = rate !== undefined
            return (
              <div
                key={title}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
                  i > 0 ? 'border-t border-line/60' : ''
                }`}
              >
                <p className="font-medium">{title}</p>

                {isSet ? (
                  <div className="flex items-center gap-2">
                    <PercentField value={rate} onChange={(v) => setRepairRate(title, v)} />
                    <button
                      onClick={() => clearRepairRate(title)}
                      title="Убрать свой процент (будет по ставке мастера)"
                      className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted">по ставке мастера</span>
                    <button
                      onClick={() => setRepairRate(title, salaryPercent)}
                      className="rounded-xl border border-line px-3 py-2 text-sm text-muted transition hover:border-accent hover:text-accent"
                    >
                      Задать процент
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}