import { useState } from 'react'
import {
  Banknote, CheckCircle2, Clock, Percent, Info, Inbox, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { useRates } from '../../context/RatesContext'
import { masters } from '../../data/team'
import { salaryPercent } from '../../data/shop'
import { money, deviceIcon, formatDate } from '../../utils/format'
import {
  workCalc, orderSalary, isFinished, finishedAt, inMonth, percentFor, hasRepairRate, monthNames,
} from '../../utils/salary'
import StatusBadge from '../../components/crm/StatusBadge'

function OrderEarnings({ order, pending, showMaster }) {
  const { openOrder } = useOrders()
  const { rates } = useRates()
  const Icon = deviceIcon(order.type)
  const total = orderSalary(order, rates)
  const when = pending ? null : finishedAt(order)

  return (
    <li className="rounded-2xl border border-line bg-card">
      <button
        onClick={() => openOrder(order.id)}
        className="flex w-full flex-wrap items-center gap-4 p-4 text-left"
      >
        <span className="rounded-xl bg-accent/10 p-3 text-accent">
          <Icon size={20} />
        </span>
        <div className="min-w-[180px] flex-1">
          <p className="font-medium">
            {order.device}
            <span className="ml-2 text-xs font-normal text-accent">{order.id}</span>
          </p>
          <p className="text-sm text-muted">
            {order.client}
            {when ? ` · выполнен ${formatDate(when)}` : ''}
          </p>
        </div>
        {showMaster && <span className="text-sm text-muted">{order.master}</span>}
        {pending && <StatusBadge status={order.status} />}
        <div className="text-right">
          <p className={`text-lg font-bold ${pending ? 'text-amber-400' : 'text-accent'}`}>
            {pending ? '≈ ' : '+'}
            {money(total)}
          </p>
          <p className="text-xs text-muted">{pending ? 'ожидается' : 'к зарплате'}</p>
        </div>
      </button>

      <div className="overflow-x-auto border-t border-line/60 px-4 py-3">
        {order.works.length === 0 ? (
          <p className="py-1 text-sm text-muted">Работы не указаны, зарплата 0 ₽</p>
        ) : (
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th className="pb-2 font-normal">Работа</th>
                <th className="pb-2 text-right font-normal">Цена</th>
                <th className="pb-2 text-right font-normal">Запчасть</th>
                <th className="pb-2 text-right font-normal">Остаток</th>
                <th className="pb-2 text-right font-normal">%</th>
                <th className="pb-2 text-right font-normal">Зарплата</th>
              </tr>
            </thead>
            <tbody>
              {order.works.map((w) => {
                const c = workCalc(w, percentFor(rates, order.master, w.title))
                const special = hasRepairRate(rates, w.title)
                return (
                  <tr key={w.id} className="border-t border-line/40">
                    <td className="py-2">
                      <p>{w.title}</p>
                      {w.partName && <p className="text-xs text-muted">{w.partName}</p>}
                    </td>
                    <td className="py-2 text-right">{money(c.price)}</td>
                    <td className="py-2 text-right text-muted">
                      {c.partCost ? '−' + money(c.partCost) : '—'}
                    </td>
                    <td className="py-2 text-right">{money(c.profit)}</td>
                    <td
                      className={`py-2 text-right ${special ? 'font-semibold text-violet-400' : 'text-muted'}`}
                      title={special ? 'Ставка за этот вид ремонта' : 'Личная ставка мастера'}
                    >
                      {c.percent}%
                    </td>
                    <td className="py-2 text-right font-semibold text-accent">{money(c.salary)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </li>
  )
}

export default function Salary() {
  const { user } = useAuth()
  const { orders } = useOrders()
  const { rates } = useRates()
  const isDirector = user.role === 'director'
  const [master, setMaster] = useState('all')

  // выбранный месяц (по умолчанию текущий)
  const now = new Date()
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const isCurrent = view.y === now.getFullYear() && view.m === now.getMonth()
  const shift = (d) =>
    setView((v) => {
      const dt = new Date(v.y, v.m + d, 1)
      return { y: dt.getFullYear(), m: dt.getMonth() }
    })

  const scope = orders.filter((o) => {
    if (!o.master) return false
    if (isDirector) return master === 'all' || o.master === master
    return o.master === user.name
  })

  const finished = scope
    .filter((o) => isFinished(o) && inMonth(o, view.y, view.m))
    .sort((a, b) => finishedAt(b) - finishedAt(a))

  // «в работе» показываем только для текущего месяца
  const pending = isCurrent ? scope.filter((o) => !isFinished(o) && o.works.length > 0) : []

  const earned = finished.reduce((s, o) => s + orderSalary(o, rates), 0)
  const pendingSum = pending.reduce((s, o) => s + orderSalary(o, rates), 0)

  // личная ставка для карточки
  const names = isDirector
    ? master === 'all' ? masters.map((m) => m.name) : [master]
    : [user.name]
  const list = names.length > 0 ? names.map((n) => rates.masters[n] ?? salaryPercent) : [salaryPercent]
  const lo = Math.min(...list)
  const hi = Math.max(...list)
  const rateLabel = lo === hi ? lo + '%' : `${lo}–${hi}%`

  const stats = [
    { label: 'Начислено', value: money(earned), hint: `за ${monthNames[view.m].toLowerCase()}`, icon: Banknote, cls: 'bg-accent/15 text-accent' },
    { label: 'Выполнено заказов', value: finished.length, hint: 'готовы или выданы', icon: CheckCircle2, cls: 'bg-sky-500/15 text-sky-400' },
    { label: 'Ожидается', value: money(pendingSum), hint: isCurrent ? 'по заказам в работе' : 'только для текущего месяца', icon: Clock, cls: 'bg-amber-500/15 text-amber-400' },
    { label: 'Личная ставка', value: rateLabel, hint: 'у некоторых ремонтов своя ставка', icon: Percent, cls: 'bg-violet-500/15 text-violet-400' },
  ]

  const byMaster = masters.map((m) => {
    const mine = finished.filter((o) => o.master === m.name)
    return {
      name: m.name,
      percent: rates.masters[m.name] ?? salaryPercent,
      count: mine.length,
      sum: mine.reduce((s, o) => s + orderSalary(o, rates), 0),
    }
  })

  return (
    <div className="animate-fade-up space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{isDirector ? 'Зарплата мастеров' : 'Моя зарплата'}</h1>
          <p className="text-sm text-muted">Расчёт по календарным месяцам</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          {isDirector && (
            <select
              value={master}
              onChange={(e) => setMaster(e.target.value)}
              className="rounded-xl border border-line bg-card px-3 py-2.5 text-sm outline-none focus:border-accent"
            >
              <option value="all">Все мастера</option>
              {masters.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, cls }) => (
          <div key={label} className="rounded-2xl border border-line bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{label}</p>
              <span className={`rounded-xl p-2.5 ${cls}`}>
                <Icon size={18} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold">{value}</p>
            <p className="mt-1 text-xs text-muted">{hint}</p>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-accent/20 bg-accent/5 p-4 text-sm">
        <Info size={18} className="mt-0.5 shrink-0 text-accent" />
        <p className="text-neutral-300">
          Как считается: <b className="text-white">стоимость ремонта − стоимость запчасти = остаток</b>.
          Мастеру идёт процент от остатка. Если директор задал свой процент за этот вид ремонта
          (в таблице он выделен{' '}
          <span className="font-semibold text-violet-400">фиолетовым</span>), берётся он. Иначе
          личный процент мастера. Заказ попадает в тот месяц, когда стал готов.
        </p>
      </div>

      {/* СВОДКА ПО МАСТЕРАМ (директор) */}
      {isDirector && master === 'all' && (
        <section>
          <h2 className="mb-3 font-semibold">По мастерам за {monthNames[view.m].toLowerCase()}</h2>
          {byMaster.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line py-8 text-center text-sm text-muted">
              Нет сотрудников. Добавьте их в разделе «Сотрудники».
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {byMaster.map((m) => (
                <div key={m.name} className="rounded-2xl border border-line bg-card p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{m.name}</p>
                    <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-semibold text-violet-400">
                      {m.percent}%
                    </span>
                  </div>
                  <p className="mt-2 text-xl font-bold text-accent">{money(m.sum)}</p>
                  <p className="text-xs text-muted">заказов выполнено: {m.count}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* НАЧИСЛЕНО */}
      <section>
        <h2 className="mb-3 font-semibold">Начисления по заказам</h2>
        {finished.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-line bg-card py-12 text-center">
            <span className="rounded-full bg-accent/10 p-4 text-accent">
              <Inbox size={28} />
            </span>
            <p className="mt-3 font-medium">
              В {monthNames[view.m].toLowerCase()} {view.y} нет выполненных заказов
            </p>
            <p className="mt-1 text-sm text-muted">Попробуйте переключить месяц стрелками</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {finished.map((o) => (
              <OrderEarnings key={o.id} order={o} showMaster={isDirector} />
            ))}
          </ul>
        )}
      </section>

      {/* ОЖИДАЕТСЯ */}
      {pending.length > 0 && (
        <section>
          <h2 className="mb-3 font-semibold">Заказы в работе</h2>
          <ul className="space-y-3">
            {pending.map((o) => (
              <OrderEarnings key={o.id} order={o} pending showMaster={isDirector} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}