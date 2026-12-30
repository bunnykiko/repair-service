import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { supabase } from '../supabase'
import { orders as seed, statuses } from '../data/mockData'
import { stockSeed, seedWorks, incomingRequests } from '../data/shop'


const OrdersContext = createContext(null)


// Порядок статусов: принят → ... → выдан
export const statusKeys = Object.keys(statuses)


// Определяем тип устройства по названию (для стартовых заказов)
function guessType(device) {
  if (/ipad|tab/i.test(device)) return 'tablet'
  if (/iphone|samsung|xiaomi|redmi|honor|galaxy/i.test(device)) return 'phone'
  return 'laptop'
}


const phones = [
  '+7 912 345-67-81',
  '+7 925 111-22-33',
  '+7 903 555-44-10',
  '+7 960 222-18-76',
  '+7 917 808-09-12',
]


// Срок готовности: через N дней от сегодня, в 18:00
function dayAt18(offsetDays) {
  const d = new Date()
  d.setHours(18, 0, 0, 0)
  d.setDate(d.getDate() + offsetDays)
  return d.getTime()
}


// Смещения сроков для стартовых заказов (по порядку в mockData)
const deadlineOffsets = [1, 2, 3, 4, 0, 0, -1, -3, -5, -6]


// История смены статусов для стартовых заказов
function buildHistory(status, createdAt) {
  const steps = statusKeys.slice(0, statusKeys.indexOf(status) + 1)
  const gap = (Date.now() - createdAt) / steps.length
  return steps.map((s, i) => ({ status: s, time: Math.round(createdAt + gap * i) }))
}


function initOrders() {
  const now = Date.now()

  // Новые заявки без мастера
  const requests = incomingRequests.map(({ minutesAgo, deadlineDays, ...r }) => {
    const createdAt = now - minutesAgo * 60000
    return {
      ...r,
      createdAt,
      deadline: dayAt18(deadlineDays),
      history: [{ status: 'new', time: createdAt }],
      works: [],
    }
  })

  // Обычные заказы
  const regular = seed.map((o, i) => {
    const createdAt = now - (o.today ? (i + 1) * 2 : (i + 1) * 20) * 3600000
    return {
      ...o,
      type: guessType(o.device),
      phone: phones[i % phones.length],
      createdAt,
      deadline: dayAt18(deadlineOffsets[i] ?? 2),
      history: buildHistory(o.status, createdAt),
      works: seedWorks[o.id] || [],
    }
  })

  return [...requests, ...regular]
}


// ---------- Перевод между видом в приложении и строкой в таблице ----------


const ORDER_KNOWN = [
  'id', 'client', 'phone', 'type', 'device', 'problem', 'master', 'status',
  'price', 'today', 'createdAt', 'deadline', 'discount', 'history', 'works',
]

function orderToRow(o) {
  const extra = {}
  Object.keys(o).forEach((k) => {
    if (!ORDER_KNOWN.includes(k) && o[k] !== undefined) extra[k] = o[k]
  })
  return {
    id: o.id,
    client: o.client ?? '',
    phone: o.phone ?? '',
    type: o.type ?? '',
    device: o.device ?? '',
    problem: o.problem ?? '',
    master: o.master ?? '',
    status: o.status ?? 'new',
    price: Number(o.price) || 0,
    is_today: !!o.today,
    created_at: Number(o.createdAt) || Date.now(),
    deadline: o.deadline ?? null,
    discount: Number(o.discount) || 0,
    history: o.history ?? [],
    works: o.works ?? [],
    extra,
  }
}

function rowToOrder(r) {
  return {
    ...(r.extra || {}),
    id: r.id,
    client: r.client,
    phone: r.phone,
    type: r.type,
    device: r.device,
    problem: r.problem,
    master: r.master,
    status: r.status,
    price: Number(r.price) || 0,
    today: !!r.is_today,
    createdAt: Number(r.created_at),
    deadline: r.deadline ?? undefined,
    discount: Number(r.discount) || 0,
    history: r.history || [],
    works: r.works || [],
  }
}


const STOCK_KNOWN = ['id', 'name', 'type', 'device', 'qty', 'min', 'cost', 'lastIncoming']

const fromId = (v) => (/^\d+$/.test(String(v)) ? Number(v) : v)

function stockToRow(p) {
  const extra = {}
  Object.keys(p).forEach((k) => {
    if (!STOCK_KNOWN.includes(k) && p[k] !== undefined) extra[k] = p[k]
  })
  return {
    id: String(p.id),
    name: p.name ?? '',
    type: p.type ?? 'other',
    device: p.device ?? '',
    qty: Math.round(Number(p.qty) || 0),
    min_qty: Math.round(Number(p.min) || 0),
    cost: Number(p.cost) || 0,
    last_incoming: p.lastIncoming ?? null,
    extra,
  }
}

function rowToStock(r) {
  return {
    ...(r.extra || {}),
    id: fromId(r.id),
    name: r.name,
    type: r.type,
    device: r.device,
    qty: Number(r.qty) || 0,
    min: Number(r.min_qty) || 0,
    cost: Number(r.cost) || 0,
    lastIncoming: r.last_incoming ?? null,
  }
}

// Правка позиции склада (в виде приложения) → правка строки в таблице
function stockPatchToRow(patch) {
  const out = {}
  if ('name' in patch) out.name = patch.name ?? ''
  if ('type' in patch) out.type = patch.type ?? 'other'
  if ('device' in patch) out.device = patch.device ?? ''
  if ('qty' in patch) out.qty = Math.round(Number(patch.qty) || 0)
  if ('min' in patch) out.min_qty = Math.round(Number(patch.min) || 0)
  if ('cost' in patch) out.cost = Number(patch.cost) || 0
  if ('lastIncoming' in patch) out.last_incoming = patch.lastIncoming ?? null
  return out
}


// Первый запуск: если база пустая, заполняем её стартовыми заказами и складом (один раз)
let seedPromise = null
function seedOnce() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const { data: marker, error } = await supabase
        .from('meta')
        .select('key')
        .eq('key', 'ordersSeed')
        .maybeSingle()
      if (error) throw error
      if (marker) return false

      const o = await supabase
        .from('orders')
        .upsert(initOrders().map(orderToRow), { onConflict: 'id', ignoreDuplicates: true })
      if (o.error) throw o.error

      const s = await supabase
        .from('stock')
        .upsert(stockSeed.map(stockToRow), { onConflict: 'id', ignoreDuplicates: true })
      if (s.error) throw s.error

      const m = await supabase
        .from('meta')
        .upsert({ key: 'ordersSeed', value: { at: Date.now() } }, { onConflict: 'key', ignoreDuplicates: true })
      if (m.error) throw m.error
      return true
    })().catch((e) => {
      console.error('Не удалось заполнить базу стартовыми данными:', e)
      seedPromise = null
      return false
    })
  }
  return seedPromise
}


export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState([])
  const [stock, setStock] = useState([])
  const [ready, setReady] = useState(false)
  const [newOrderOpen, setNewOrderOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const timers = useRef({})


  const loadOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) return console.error('Не удалось прочитать заказы:', error)
    setOrders(data.map(rowToOrder))
    setReady(true)
  }

  const loadStock = async () => {
    const { data, error } = await supabase.from('stock').select('*')
    if (error) return console.error('Не удалось прочитать склад:', error)
    const list = data.map(rowToStock)
    list.sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true }))
    setStock(list)
  }

  // Подождать долю секунды, чтобы пачка событий вызвала одну загрузку
  const later = (name, fn) => {
    clearTimeout(timers.current[name])
    timers.current[name] = setTimeout(fn, 200)
  }


  useEffect(() => {
    let alive = true
    loadOrders()
    loadStock()
    seedOnce().then((did) => {
      if (did && alive) {
        loadOrders()
        loadStock()
      }
    })

    const channel = supabase
      .channel('crm-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () =>
        later('orders', loadOrders)
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stock' }, () =>
        later('stock', loadStock)
      )
      .subscribe()

    // вернулись на вкладку: обновляем данные
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        loadOrders()
        loadStock()
      }
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      alive = false
      supabase.removeChannel(channel)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])


  // Изменить поля заказа: сразу на экране и в базе
  const patchOrder = (id, patch) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)))
    supabase
      .from('orders')
      .update(patch)
      .eq('id', id)
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка записи заказа:', error)
          loadOrders()
        }
      })
  }

  // Изменить остаток на складе (в базе операция атомарная)
  const adjustStock = (id, delta) => {
    setStock((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: Math.max(0, p.qty + delta) } : p))
    )
    supabase
      .rpc('adjust_stock', { p_id: String(id), p_delta: delta })
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка изменения склада:', error)
          loadStock()
        }
      })
  }


  // Создание заказа. Номер выдаёт база, поэтому функция асинхронная и возвращает номер
  const addOrder = async (data) => {
    const { data: id, error } = await supabase.rpc('next_order_id')
    if (error) throw error

    const now = Date.now()
    const order = {
      ...data,
      id,
      status: 'new',
      today: true,
      createdAt: now,
      deadline: data.deadline ?? dayAt18(2),
      history: [{ status: 'new', time: now }],
      works: [],
    }

    const res = await supabase.from('orders').insert(orderToRow(order))
    if (res.error) throw res.error

    setOrders((prev) => [order, ...prev.filter((o) => o.id !== id)])
    return id
  }


  const changeStatus = (id, status) => {
    const o = orders.find((x) => x.id === id)
    if (!o || o.status === status) return
    patchOrder(id, {
      status,
      history: [...o.history, { status, time: Date.now() }],
    })
  }


  // Принять заявку в работу (или назначить мастера)
  const acceptOrder = (id, masterName) => {
    const o = orders.find((x) => x.id === id)
    if (!o) return
    const patch = { master: masterName }
    if (o.status === 'new') {
      patch.status = 'diagnostics'
      patch.history = [...o.history, { status: 'diagnostics', time: Date.now() }]
    }
    patchOrder(id, patch)
  }


  // Разрешённая скидка по заказу, % (задаёт директор)
  const setOrderDiscount = (id, percent) => {
    const value = Math.min(50, Math.max(0, Math.round(Number(percent) || 0)))
    patchOrder(id, { discount: value })
  }


  // Добавить выполненную работу (и списать запчасть со склада)
  const addWork = (orderId, work) => {
    const order = orders.find((o) => o.id === orderId)
    if (!order) return
    const full = JSON.parse(JSON.stringify({ ...work, id: 'w' + Date.now() }))
    patchOrder(orderId, { works: [...order.works, full] })

    const part = work.partId ? stock.find((p) => p.id === work.partId) : null
    if (part && part.qty > 0) adjustStock(part.id, -1)
  }


  // Удалить работу (запчасть возвращается на склад)
  const removeWork = (orderId, workId) => {
    const order = orders.find((o) => o.id === orderId)
    const work = order?.works.find((w) => w.id === workId)
    if (!work) return
    patchOrder(orderId, { works: order.works.filter((w) => w.id !== workId) })
    if (work.partId && stock.some((p) => p.id === work.partId)) adjustStock(work.partId, 1)
  }


  // ---------- Склад (правит только директор) ----------


  // Новая позиция. Если указан остаток, он считается первым приходом
  const addStockItem = (data) => {
    const item = {
      ...data,
      id: Date.now(),
      lastIncoming: data.qty > 0 ? { date: Date.now(), qty: data.qty } : null,
    }
    setStock((prev) => [...prev, item])
    supabase
      .from('stock')
      .insert(stockToRow(item))
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка добавления позиции:', error)
          loadStock()
        }
      })
  }


  // Правка названия, цены, остатка и т. д.
  const updateStockItem = (id, patch) => {
    setStock((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
    const rowPatch = stockPatchToRow(patch)
    if (Object.keys(rowPatch).length === 0) return
    supabase
      .from('stock')
      .update(rowPatch)
      .eq('id', String(id))
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка правки склада:', error)
          loadStock()
        }
      })
  }


  // Приход товара: прибавляем количество и запоминаем дату
  const receiveStock = (id, qty, date) => {
    const n = Math.round(Number(qty) || 0)
    if (n <= 0) return
    const last = { date, qty: n }
    setStock((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: p.qty + n, lastIncoming: last } : p))
    )
    supabase
      .rpc('receive_stock', { p_id: String(id), p_qty: n, p_last: last })
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка прихода товара:', error)
          loadStock()
        }
      })
  }


  const removeStockItem = (id) => {
    setStock((prev) => prev.filter((p) => p.id !== id))
    supabase
      .from('stock')
      .delete()
      .eq('id', String(id))
      .then(({ error }) => {
        if (error) {
          console.error('Ошибка удаления позиции:', error)
          loadStock()
        }
      })
  }


  const openNewOrder = () => setNewOrderOpen(true)
  const closeNewOrder = () => setNewOrderOpen(false)
  const openOrder = (id) => setSelectedId(id)
  const closeOrder = () => setSelectedId(null)


  return (
    <OrdersContext.Provider
      value={{
        orders,
        stock,
        ready,
        addOrder,
        changeStatus,
        acceptOrder,
        setOrderDiscount,
        addWork,
        removeWork,
        addStockItem,
        updateStockItem,
        receiveStock,
        removeStockItem,
        newOrderOpen,
        openNewOrder,
        closeNewOrder,
        selectedId,
        openOrder,
        closeOrder,
      }}
    >
      {children}
    </OrdersContext.Provider>
  )
}


export const useOrders = () => useContext(OrdersContext)