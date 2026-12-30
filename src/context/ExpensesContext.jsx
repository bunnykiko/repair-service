import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { supabase } from '../supabase'


const ExpensesContext = createContext(null)


const uid = () => 'e' + Date.now() + Math.random().toString(36).slice(2, 7)


const rowToExpense = (r) => ({
  id: r.id,
  title: r.title,
  amount: Number(r.amount),
  year: r.exp_year,
  month: r.exp_month,
  order: Number(r.sort) || 0,
})

const expenseToRow = (e) => ({
  id: e.id,
  title: e.title,
  amount: e.amount,
  exp_year: e.year,
  exp_month: e.month,
  sort: e.order || 0,
})


// Стартовые расходы для демо: на текущий и прошлый месяц
function seedList() {
  const now = new Date()
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const make = (n, d, title, amount) => ({
    id: `seed-${d.getFullYear()}-${d.getMonth()}-${n}`,
    title,
    amount,
    year: d.getFullYear(),
    month: d.getMonth(),
    order: n,
  })
  return [
    make(1, now, 'Аренда помещения', 25000),
    make(2, now, 'Реклама', 6000),
    make(3, now, 'Коммунальные услуги', 4500),
    make(4, prev, 'Аренда помещения', 25000),
    make(5, prev, 'Реклама', 5000),
    make(6, prev, 'Коммунальные услуги', 4200),
  ]
}


// Заполняем базу стартовыми расходами один раз
let seedPromise = null
function seedOnce() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const { data: marker, error } = await supabase
        .from('meta')
        .select('key')
        .eq('key', 'expensesSeed')
        .maybeSingle()
      if (error) throw error
      if (marker) return false

      const r = await supabase
        .from('expenses')
        .upsert(seedList().map(expenseToRow), { onConflict: 'id', ignoreDuplicates: true })
      if (r.error) throw r.error

      const m = await supabase
        .from('meta')
        .upsert({ key: 'expensesSeed', value: { at: Date.now() } }, { onConflict: 'key', ignoreDuplicates: true })
      if (m.error) throw m.error
      return true
    })().catch((e) => {
      console.error('Не удалось создать стартовые расходы:', e)
      seedPromise = null
      return false
    })
  }
  return seedPromise
}


export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([])
  const timer = useRef(null)


  const load = async () => {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('sort', { ascending: true })
    if (error) return console.error('Не удалось прочитать расходы:', error)
    setExpenses(data.map(rowToExpense))
  }


  useEffect(() => {
    let alive = true
    load()
    seedOnce().then((did) => {
      if (did && alive) load()
    })

    const channel = supabase
      .channel('expenses-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, () => {
        clearTimeout(timer.current)
        timer.current = setTimeout(load, 200)
      })
      .subscribe()

    return () => {
      alive = false
      supabase.removeChannel(channel)
    }
  }, [])


  // Возвращает текст ошибки или пустую строку
  const addExpense = (title, amount, year, month) => {
    const t = title.trim()
    if (!t) return 'Укажите, на что расход'
    if (!(Number(amount) > 0)) return 'Укажите сумму'
    const item = {
      id: uid(),
      title: t,
      amount: Math.round(Number(amount)),
      year,
      month,
      order: Date.now(),
    }
    setExpenses((list) => [...list, item])
    supabase
      .from('expenses')
      .insert(expenseToRow(item))
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка записи расхода:', error)
          load()
        }
      })
    return ''
  }


  const removeExpense = (id) => {
    setExpenses((list) => list.filter((e) => e.id !== id))
    supabase
      .from('expenses')
      .delete()
      .eq('id', id)
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка удаления расхода:', error)
          load()
        }
      })
  }


  // Скопировать расходы прошлого месяца в выбранный (то, чего там ещё нет)
  const copyFromPrevious = (year, month) => {
    const prev = new Date(year, month - 1, 1)
    const have = new Set(
      expenses.filter((e) => e.year === year && e.month === month).map((e) => e.title)
    )
    const added = expenses
      .filter(
        (e) => e.year === prev.getFullYear() && e.month === prev.getMonth() && !have.has(e.title)
      )
      .map((e, i) => ({ ...e, id: uid(), year, month, order: Date.now() + i }))
    if (added.length === 0) return

    setExpenses((list) => [...list, ...added])
    supabase
      .from('expenses')
      .insert(added.map(expenseToRow))
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка копирования расходов:', error)
          load()
        }
      })
  }


  return (
    <ExpensesContext.Provider value={{ expenses, addExpense, removeExpense, copyFromPrevious }}>
      {children}
    </ExpensesContext.Provider>
  )
}


export const useExpenses = () => useContext(ExpensesContext)