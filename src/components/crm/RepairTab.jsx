import { useState } from 'react'
import { Plus, Trash2, Package, Wrench, Lock, Tag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { useRates } from '../../context/RatesContext'
import { usePrices } from '../../context/PricesContext'
import { money } from '../../utils/format'
import {
  workCalc, orderSalary, orderTotal, orderParts, percentFor, hasRepairRate,
} from '../../utils/salary'

const inputClass =
  'w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60'

// Ремонт «вручную» есть всегда, цены в прайсе у него нет
const CUSTOM = { id: 'custom', title: 'Другое (указать вручную)', partType: 'any' }

export default function RepairTab({ order }) {
  const { user } = useAuth()
  const { stock, addWork, removeWork } = useOrders()
  const { rates } = useRates()
  const { priceFor, repairsFor } = usePrices()
  const isDirector = user.role === 'director'

  const [repairId, setRepairId] = useState('')
  const [title, setTitle] = useState('')
  const [partId, setPartId] = useState('')
  const [edited, setEdited] = useState(null) // цена, введённая вручную (иначе по прайсу)
  const [error, setError] = useState('')

  // Ремонты, у которых есть цена для этой модели
  const options = [...repairsFor(order.device), CUSTOM]
  const repair = options.find((r) => r.id === repairId) ?? options[0]

  // Цена по прайс-листу для модели из заказа
  const found = priceFor(order.device, repair.id)
  const base = found.price
  const discount = order.discount || 0
  const isCustom = repair.id === 'custom'

  const freeEdit = isDirector || isCustom
  const canEdit = freeEdit || discount > 0
  const minPrice = freeEdit ? 0 : Math.ceil(base * (1 - discount / 100))
  const price = canEdit && edited !== null ? edited : String(base)

  // Какие запчасти показывать для выбранного ремонта
  const parts =
    repair.partType === 'any'
      ? stock
      : repair.partType
        ? stock.filter((p) => p.type === repair.partType)
        : []

  const part = stock.find((p) => String(p.id) === partId)

  // Название работы и процент, который к ней применится
  const workName = isCustom ? title.trim() : repair.title
  const percent = percentFor(rates, order.master, workName)
  const special = hasRepairRate(rates, workName)
  const calc = workCalc({ price, partCost: part ? part.cost : 0 }, percent)

  const locked = order.status === 'done'
  const noMaster = !order.master

  const changeRepair = (id) => {
    setRepairId(id)
    setPartId('')
    setEdited(null)
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    if (!workName) return setError('Укажите название ремонта')
    if (!(Number(price) > 0)) return setError('Укажите стоимость ремонта')
    if (Number(price) < minPrice) {
      return setError(`Цена не может быть ниже ${money(minPrice)} (разрешена скидка до ${discount}%)`)
    }

    addWork(order.id, {
      title: workName,
      price: Number(price),
      partId: part ? part.id : null,
      partName: part ? part.name : '',
      partCost: part ? part.cost : 0,
    })
    setTitle('')
    setPartId('')
    setEdited(null)
    setError('')
  }

  const totalPrice = orderTotal({ ...order, price: 0 })
  const totalParts = orderParts(order)
  const totalSalary = orderSalary(order, rates)

  return (
    <div className="space-y-6">
      {/* ФОРМА */}
      {noMaster ? (
        <div className="flex items-center gap-3 rounded-xl border border-line bg-bg/60 p-4 text-sm text-muted">
          <Lock size={18} />
          Сначала примите заказ в работу на вкладке «Обзор».
        </div>
      ) : locked ? (
        <div className="flex items-center gap-3 rounded-xl border border-line bg-bg/60 p-4 text-sm text-muted">
          <Lock size={18} />
          Заказ выдан, изменять список работ нельзя.
        </div>
      ) : (
        <form onSubmit={submit} className="rounded-2xl border border-line bg-bg/60 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Wrench size={16} className="text-accent" />
            Добавить ремонт
          </h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs text-muted">Вид ремонта</span>
              <select
                value={repair.id}
                onChange={(e) => changeRepair(e.target.value)}
                className={inputClass}
              >
                {options.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs text-muted">Стоимость для клиента, ₽</span>
              <input
                type="number"
                min="0"
                value={price}
                disabled={!canEdit}
                onChange={(e) => {
                  setEdited(e.target.value)
                  setError('')
                }}
                className={inputClass}
              />
            </label>

            {/* Откуда взялась цена */}
            {!isCustom && (
              <div className="space-y-1 text-xs sm:col-span-2">
                <p className="flex items-center gap-1.5 text-muted">
                  <Tag size={12} />
                  {found.model
                    ? `Цена по прайс-листу: ${found.model}`
                    : `Общая цена (модели «${order.device}» нет в прайс-листе)`}
                </p>
                {!canEdit && (
                  <p className="flex items-center gap-1.5 text-muted">
                    <Lock size={12} />
                    Цену может менять только директор. Скидку он разрешает в заказе на вкладке «Обзор».
                  </p>
                )}
                {!isDirector && discount > 0 && (
                  <p className="text-accent">
                    Директор разрешил скидку до {discount}%: цена не ниже {money(minPrice)}
                  </p>
                )}
              </div>
            )}

            {isCustom && (
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs text-muted">Название ремонта</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Например, пайка контроллера питания"
                  className={inputClass}
                />
              </label>
            )}

            {repair.partType && (
              <label className="block sm:col-span-2">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs text-muted">
                  <Package size={13} />
                  Запчасть со склада
                </span>
                <select
                  value={partId}
                  onChange={(e) => setPartId(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Без запчасти</option>
                  {parts.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.qty === 0}>
                      {p.name} · {p.qty > 0 ? `${p.qty} шт` : 'нет в наличии'} · {money(p.cost)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Расчёт */}
          <div className="mt-4 rounded-xl border border-accent/20 bg-accent/5 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Стоимость ремонта</span>
              <span>{money(calc.price)}</span>
            </div>
            <div className="mt-1.5 flex justify-between">
              <span className="text-muted">− Запчасть</span>
              <span>{money(calc.partCost)}</span>
            </div>
            <div className="mt-1.5 flex justify-between border-t border-line/60 pt-1.5">
              <span className="text-muted">= Остаток</span>
              <span>{money(calc.profit)}</span>
            </div>
            <div className="mt-1.5 flex justify-between font-semibold text-accent">
              <span>
                Зарплата мастера ({percent}% от остатка
                {special ? ', ставка за этот ремонт' : ''})
              </span>
              <span>{money(calc.salary)}</span>
            </div>
          </div>

          {error && <p className="mt-3 text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
          >
            <Plus size={16} />
            Добавить в заказ
          </button>
        </form>
      )}

      {/* СПИСОК РАБОТ */}
      <div>
        <h3 className="text-sm font-semibold">Выполненные работы</h3>

        {order.works.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-line py-8 text-center text-sm text-muted">
            Пока ничего не добавлено
          </p>
        ) : (
          <>
            <ul className="mt-3 space-y-2">
              {order.works.map((w) => {
                const c = workCalc(w, percentFor(rates, order.master, w.title))
                return (
                  <li
                    key={w.id}
                    className="flex items-center gap-3 rounded-xl border border-line bg-bg/60 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{w.title}</p>
                      <p className="truncate text-xs text-muted">
                        {w.partName ? `${w.partName} · ${money(w.partCost)}` : 'Без запчасти'}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-semibold">{money(c.price)}</p>
                      <p className="text-xs text-accent">
                        зарплата {money(c.salary)} · {c.percent}%
                      </p>
                    </div>
                    {!locked && (
                      <button
                        onClick={() => removeWork(order.id, w.id)}
                        title="Удалить (запчасть вернётся на склад)"
                        className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-bg/60 p-3">
                <p className="text-xs text-muted">Клиенту</p>
                <p className="mt-1 font-bold">{money(totalPrice)}</p>
              </div>
              <div className="rounded-xl bg-bg/60 p-3">
                <p className="text-xs text-muted">Запчасти</p>
                <p className="mt-1 font-bold">{money(totalParts)}</p>
              </div>
              <div className="rounded-xl border border-accent/30 bg-accent/10 p-3">
                <p className="text-xs text-muted">Зарплата</p>
                <p className="mt-1 font-bold text-accent">{money(totalSalary)}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}