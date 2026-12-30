import { salaryPercent } from '../data/shop'

// Есть ли у ремонта свой процент (задал директор)
export const hasRepairRate = (rates, workTitle) =>
  rates?.repairs?.[workTitle] !== undefined

// Какой процент применить к работе:
// 1) если директор задал процент за этот ремонт, берём его
// 2) иначе личный процент мастера
export function percentFor(rates, masterName, workTitle) {
  const special = rates?.repairs?.[workTitle]
  if (special !== undefined) return special
  return rates?.masters?.[masterName] ?? salaryPercent
}

// Расчёт по одной работе:
// остаток = цена ремонта − стоимость запчасти, зарплата = процент от остатка
export function workCalc(work, percent = salaryPercent) {
  const price = Number(work.price) || 0
  const partCost = Number(work.partCost) || 0
  const profit = Math.max(0, price - partCost)
  const salary = Math.round((profit * percent) / 100)
  return { price, partCost, profit, salary, percent }
}

// Зарплата мастера по всему заказу
export const orderSalary = (order, rates) =>
  order.works.reduce(
    (sum, w) => sum + workCalc(w, percentFor(rates, order.master, w.title)).salary,
    0
  )

// Стоимость заказа для клиента: сумма работ или предварительная цена
export const orderTotal = (order) =>
  order.works.length > 0
    ? order.works.reduce((sum, w) => sum + (Number(w.price) || 0), 0)
    : order.price

// Сумма запчастей в заказе
export const orderParts = (order) =>
  order.works.reduce((sum, w) => sum + (Number(w.partCost) || 0), 0)

// Заказ выполнен (готов к выдаче или выдан)
export const isFinished = (order) => order.status === 'ready' || order.status === 'done'

// Когда заказ стал готов
export const finishedAt = (order) =>
  order.history.find((h) => h.status === 'ready' || h.status === 'done')?.time ?? null

// Заказ завершён в выбранном календарном месяце (month: 0 = январь ... 11 = декабрь)
export const inMonth = (order, year, month) => {
  const t = finishedAt(order)
  if (t === null) return false
  const d = new Date(t)
  return d.getFullYear() === year && d.getMonth() === month
}

export const monthNames = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
]

// Старый расчёт за 30 дней оставлен, чтобы другие файлы не сломались
export const periodDays = 30

export const inPeriod = (order) => {
  const t = finishedAt(order)
  return t !== null && Date.now() - t <= periodDays * 86400000
}