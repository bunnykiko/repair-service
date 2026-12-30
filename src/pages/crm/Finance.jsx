import { useState } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts'
import {
  Wallet, Receipt, PiggyBank, Calculator, ChevronLeft, ChevronRight, ShieldAlert,
  Plus, Trash2, Copy, TrendingUp, TrendingDown, Inbox,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { useRates } from '../../context/RatesContext'
import { useExpenses } from '../../context/ExpensesContext'
import { money } from '../../utils/format'
import { orderTotal, orderParts, orderSalary, monthNames } from '../../utils/salary'
import { monthStats } from '../../utils/finance'

const inputClass =
  'w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20'

export default function Finance() {
  const { user } = useAuth()
  const { orders } = useOrders()
  const { rates } = useRates()
  const { expenses, addExpense, removeExpense, copyFromPrevious } = useExpenses()

  const now = new Date()
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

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

  const isCurrent = view.y === now.getFullYear() && view.m === now.getMonth()
  const shift = (d) =>
    setView((v) => {
      const dt = new Date(v.y, v.m + d, 1)
      return { y: dt.getFullYear(), m: dt.getMonth() }
    })

  // ---------- Расчёты ----------
  const cur = monthStats(orders, rates, expenses, view.y, view.m)
  const prevDate = new Date(view.y, view.m - 1, 1)
  const prev = monthStats(orders, rates, expenses, prevDate.getFullYear(), prevDate.getMonth())
  const delta =
    prev.revenue > 0 ? Math.round(((cur.revenue - prev.revenue) / prev.revenue) * 100) : null

  const totalCosts = cur.parts + cur.salary + cur.other
  const margin = cur.revenue > 0 ? Math.round((cur.profit / cur.revenue) * 100) : 0

  const monthExpenses = expenses.filter((e) => e.year === view.y && e.month === view.m)
  const prevHasExpenses = expenses.some(
    (e) => e.year === prevDate.getFullYear() && e.month === prevDate.getMonth()
  )

  // график за 6 месяцев, заканчивая выбранным
  const chart = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(view.y, view.m - (5 - i), 1)
    const s = monthStats(orders, rates, expenses, d.getFullYear(), d.getMonth())
    return { name: monthNames[d.getMonth()].slice(0, 3), revenue: s.revenue, profit: s.profit }
  })

  // по мастерам (по именам из заказов, чтобы удалённые мастера тоже учитывались)
  const masterMap = {}
  cur.finished.forEach((o) => {
    const name = o.master || 'Без мастера'
    if (!masterMap[name]) masterMap[name] = { name, count: 0, revenue: 0, parts: 0, salary: 0 }
    masterMap[name].count += 1
    masterMap[name].revenue += orderTotal(o)
    masterMap[name].parts += orderParts(o)
    masterMap[name].salary += orderSalary(o, rates)
  })
  const byMaster = Object.values(masterMap).sort((a, b) => b.revenue - a.revenue)

  // популярные ремонты
  const repairMap = {}
  cur.finished.forEach((o) =>
    o.works.forEach((w) => {
      if (!repairMap[w.title]) repairMap[w.title] = { title: w.title, count: 0, revenue: 0 }
      repairMap[w.title].count += 1
      repairMap[w.title].revenue += Number(w.price) || 0
    })
  )
  const topRepairs = Object.values(repairMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6)
  const topMax = topRepairs.length > 0 ? topRepairs[0].revenue : 1

  const share = (v) => (cur.revenue > 0 ? Math.round((Math.max(0, v) / cur.revenue) * 100) : 0)
  const breakdown = [
    { label: 'Запчасти', value: cur.parts, bar: 'bg-amber-400' },
    { label: 'Зарплаты мастеров', value: cur.salary, bar: 'bg-violet-400' },
    { label: 'Прочие расходы', value: cur.other, bar: 'bg-sky-400' },
    { label: 'Чистая прибыль', value: cur.profit, bar: 'bg-accent' },
  ]

  const submit = (e) => {
    e.preventDefault()
    const err = addExpense(title, amount, view.y, view.m)
    setError(err)
    if (!err) {
      setTitle('')
      setAmount('')
    }
  }

  const stats = [
    {
      label: 'Выручка',
      value: money(cur.revenue),
      icon: Wallet,
      cls: 'bg-accent/15 text-accent',
      hint:
        delta === null
          ? `заказов: ${cur.count}`
          : `${delta >= 0 ? '+' : ''}${delta}% к прошлому месяцу`,
      hintCls: delta === null ? 'text-muted' : delta >= 0 ? 'text-accent' : 'text-red-400',
      HintIcon: delta === null ? null : delta >= 0 ? TrendingUp : TrendingDown,
    },
    {
      label: 'Расходы',
      value: money(totalCosts),
      icon: Receipt,
      cls: 'bg-amber-500/15 text-amber-400',
      hint: 'запчасти + зарплаты + прочие',
      hintCls: 'text-muted',
    },
    {
      label: 'Чистая прибыль',
      value: money(cur.profit),
      icon: PiggyBank,
      cls: cur.profit >= 0 ? 'bg-sky-500/15 text-sky-400' : 'bg-red-500/15 text-red-400',
      hint: `рентабельность ${margin}%`,
      hintCls: cur.profit >= 0 ? 'text-muted' : 'text-red-400',
      valueCls: cur.profit < 0 ? 'text-red-400' : '',
    },
    {
      label: 'Средний чек',
      value: money(cur.avg),
      icon: Calculator,
      cls: 'bg-violet-500/15 text-violet-400',
      hint: `выполнено заказов: ${cur.count}`,
      hintCls: 'text-muted',
    },
  ]

  return (
    <div className="animate-fade-up space-y-4">
      {/* ШАПКА */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Финансы</h1>
          <p className="text-sm text-muted">Итоги салона по календарным месяцам</p>
        </div>

        <div className="flex items-center rounded-xl border border-line bg-card">
          <button
            onClick={() => shift(-1)}
            className="rounded-l-xl p-2.5 text-muted transition hover:text-white"
            aria-label="Предыдущий месяц"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="min-w-[150px] text-center text-sm font-semibold">
            {monthNames[view.m]} {view.y}
          </span>
          <button
            onClick={() => shift(1)}
            disabled={isCurrent}
            className="rounded-r-xl p-2.5 text-muted transition hover:text-white disabled:opacity-30 disabled:hover:text-muted"
            aria-label="Следующий месяц"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* КАРТОЧКИ */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, hintCls, HintIcon, icon: Icon, cls, valueCls }) => (
          <div key={label} className="rounded-2xl border border-line bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{label}</p>
              <span className={`rounded-xl p-2.5 ${cls}`}>
                <Icon size={18} />
              </span>
            </div>
            <p className={`mt-3 text-2xl font-bold ${valueCls || ''}`}>{value}</p>
            <p className={`mt-1 flex items-center gap-1 text-xs ${hintCls}`}>
              {HintIcon && <HintIcon size={13} />}
              {hint}
            </p>
          </div>
        ))}
      </div>

      {/* ГРАФИК + КУДА УШЛИ ДЕНЬГИ */}
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-2xl border border-line bg-card p-5 xl:col-span-2">
          <h2 className="font-semibold">Динамика за 6 месяцев</h2>
          <p className="text-sm text-muted">Выручка и чистая прибыль</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} barGap={6}>
                <CartesianGrid stroke="#262626" vertical={false} />
                <XAxis dataKey="name" stroke="#8a8a8a" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis
                  stroke="#8a8a8a"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  tickFormatter={(v) => (Math.abs(v) >= 1000 ? Math.round(v / 1000) + 'k' : v)}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    background: '#141414',
                    border: '1px solid #262626',
                    borderRadius: 12,
                    color: '#fff',
                  }}
                  formatter={(v, name) => [money(v), name]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="revenue" name="Выручка" fill="#22c55e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="profit" name="Прибыль" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5">
          <h2 className="font-semibold">Куда ушла выручка</h2>
          <p className="text-sm text-muted">Доля от {money(cur.revenue)}</p>

          {cur.revenue === 0 ? (
            <p className="mt-6 text-sm text-muted">В этом месяце ещё нет выполненных заказов.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {breakdown.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">{b.label}</span>
                    <span className="font-medium">
                      {money(b.value)} · {b.value < 0 ? 'убыток' : share(b.value) + '%'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className={`h-full rounded-full ${b.bar} transition-all`}
                      style={{ width: Math.min(100, share(b.value)) + '%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ПО МАСТЕРАМ */}
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="font-semibold">По мастерам</h2>
        <p className="text-sm text-muted">
          «Осталось салону» = выручка − запчасти − зарплата мастера (до прочих расходов)
        </p>

        {byMaster.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <span className="rounded-full bg-accent/10 p-4 text-accent">
              <Inbox size={26} />
            </span>
            <p className="mt-3 font-medium">
              В {monthNames[view.m].toLowerCase()} {view.y} нет выполненных заказов
            </p>
            <p className="mt-1 text-sm text-muted">Переключите месяц стрелками</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  <th className="pb-2 font-normal">Мастер</th>
                  <th className="pb-2 text-right font-normal">Заказов</th>
                  <th className="pb-2 text-right font-normal">Выручка</th>
                  <th className="pb-2 text-right font-normal">Запчасти</th>
                  <th className="pb-2 text-right font-normal">Зарплата</th>
                  <th className="pb-2 text-right font-normal">Осталось салону</th>
                </tr>
              </thead>
              <tbody>
                {byMaster.map((r) => (
                  <tr key={r.name} className="border-t border-line/50">
                    <td className="py-2.5 font-medium">{r.name}</td>
                    <td className="py-2.5 text-right">{r.count}</td>
                    <td className="py-2.5 text-right">{money(r.revenue)}</td>
                    <td className="py-2.5 text-right text-muted">{money(r.parts)}</td>
                    <td className="py-2.5 text-right text-violet-400">{money(r.salary)}</td>
                    <td className="py-2.5 text-right font-semibold text-accent">
                      {money(r.revenue - r.parts - r.salary)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ПОПУЛЯРНЫЕ РЕМОНТЫ + РАСХОДЫ */}
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="font-semibold">Популярные ремонты</h2>
          <p className="text-sm text-muted">По выручке за месяц</p>

          {topRepairs.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Пока нет данных по ремонтам.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {topRepairs.map((r) => (
                <li key={r.title}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="truncate">
                      {r.title} <span className="text-muted">× {r.count}</span>
                    </span>
                    <span className="shrink-0 font-medium">{money(r.revenue)}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: Math.round((r.revenue / topMax) * 100) + '%' }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-semibold">Прочие расходы</h2>
              <p className="text-sm text-muted">
                Аренда, реклама, коммунальные, всё что не запчасти и не зарплата
              </p>
            </div>
            {monthExpenses.length === 0 && prevHasExpenses && (
              <button
                onClick={() => copyFromPrevious(view.y, view.m)}
                className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-muted transition hover:border-accent hover:text-accent"
              >
                <Copy size={14} /> Взять из прошлого месяца
              </button>
            )}
          </div>

          {monthExpenses.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-line py-6 text-center text-sm text-muted">
              В этом месяце расходов пока нет
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {monthExpenses.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center gap-3 rounded-xl border border-line bg-bg/60 px-3 py-2.5"
                >
                  <span className="min-w-0 flex-1 truncate text-sm">{e.title}</span>
                  <span className="text-sm font-semibold">{money(e.amount)}</span>
                  <button
                    onClick={() => removeExpense(e.id)}
                    title="Удалить"
                    className="rounded-lg p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
              <li className="flex justify-between px-3 pt-1 text-sm">
                <span className="text-muted">Итого</span>
                <span className="font-bold">{money(cur.other)}</span>
              </li>
            </ul>
          )}

          <form onSubmit={submit} className="mt-4 border-t border-line pt-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
              <input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setError('')
                }}
                placeholder="На что расход"
                className={inputClass}
              />
              <input
                type="number"
                min="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  setError('')
                }}
                placeholder="Сумма, ₽"
                className={inputClass}
              />
            </div>
            {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
            >
              <Plus size={16} />
              Добавить расход за {monthNames[view.m].toLowerCase()}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}