import { orderTotal, orderParts, orderSalary, isFinished, inMonth } from './salary'

// Итоги салона за календарный месяц (month: 0 = январь ... 11 = декабрь)
export function monthStats(orders, rates, expenses, year, month) {
  const finished = orders.filter((o) => isFinished(o) && inMonth(o, year, month))

  const revenue = finished.reduce((s, o) => s + orderTotal(o), 0)
  const parts = finished.reduce((s, o) => s + orderParts(o), 0)
  const salary = finished.reduce((s, o) => s + orderSalary(o, rates), 0)
  const other = expenses
    .filter((e) => e.year === year && e.month === month)
    .reduce((s, e) => s + e.amount, 0)

  const profit = revenue - parts - salary - other
  const count = finished.length
  const avg = count > 0 ? Math.round(revenue / count) : 0

  return { finished, count, revenue, parts, salary, other, profit, avg }
}