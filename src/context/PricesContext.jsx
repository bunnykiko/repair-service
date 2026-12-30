import { createContext, useContext } from 'react'
import { useSettingDoc } from '../utils/useSettingDoc'
import { repairCatalog } from '../data/shop'


const PricesContext = createContext(null)


const uid = () => 'r' + Date.now() + Math.random().toString(36).slice(2, 6)


// Приводим название к виду «apple iphone 12 128gb», чтобы сравнивать
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-zа-яё0-9]+/g, ' ')
    .trim()


const toPrice = (v) => Math.max(0, Math.round(Number(v) || 0))
const isEmpty = (v) => v === '' || v === null || v === undefined


const empty = { repairs: [], base: {}, models: [] }


// Стартовый прайс (записывается в базу один раз, при первом запуске)
function makeDefaults() {
  return {
    repairs: repairCatalog
      .filter((r) => r.id !== 'custom')
      .map((r) => ({ id: r.id, title: r.title, partType: r.partType ?? null })),
    base: Object.fromEntries(
      repairCatalog.filter((r) => r.id !== 'custom').map((r) => [r.id, r.price])
    ),
    models: [
      { id: 'm-iphone-11', name: 'iPhone 11', prices: { battery: 2300, screen: 5800, connector: 1800 } },
      { id: 'm-iphone-12', name: 'iPhone 12', prices: { battery: 2800, screen: 7500, connector: 2200 } },
      { id: 'm-samsung-a52', name: 'Samsung A52', prices: { battery: 2200, screen: 5200, connector: 1700 } },
    ],
  }
}

const normalize = (d) => ({
  repairs: d.repairs || [],
  base: d.base || {},
  models: (d.models || []).map((m) => ({ ...m, prices: m.prices || {} })),
})


export function PricesProvider({ children }) {
  const { value: prices, ready, latest, commit, update } = useSettingDoc('prices', {
    initial: empty,
    makeDefaults,
    normalize,
  })


  // ---------- Общий прайс ----------
  // Пустое значение убирает общую цену
  const setBasePrice = (repairId, value) =>
    update((p) => {
      const base = { ...p.base }
      if (isEmpty(value)) delete base[repairId]
      else base[repairId] = toPrice(value)
      return { ...p, base }
    })


  // Новый вид ремонта. Возвращает текст ошибки или пустую строку
  const addRepair = (title, basePrice, partType) => {
    const clean = title.trim()
    const cur = latest.current
    if (!clean) return 'Введите название ремонта'
    if (cur.repairs.some((r) => norm(r.title) === norm(clean))) {
      return 'Такой ремонт уже есть в списке'
    }
    if (isEmpty(basePrice)) return 'Укажите цену'
    const id = uid()
    commit({
      ...cur,
      repairs: [...cur.repairs, { id, title: clean, partType: partType || null }],
      base: { ...cur.base, [id]: toPrice(basePrice) },
    })
    return ''
  }


  // Новый ремонт для конкретной модели.
  // Если такой ремонт уже есть в списке, просто ставим цену этой модели
  const addRepairToModel = (modelId, title, price, partType) => {
    const clean = title.trim()
    const cur = latest.current
    if (!clean) return 'Введите название ремонта'
    if (isEmpty(price)) return 'Укажите цену'
    const existing = cur.repairs.find((r) => norm(r.title) === norm(clean))
    const id = existing ? existing.id : uid()
    commit({
      ...cur,
      repairs: existing
        ? cur.repairs
        : [...cur.repairs, { id, title: clean, partType: partType || null }],
      models: cur.models.map((m) =>
        m.id === modelId ? { ...m, prices: { ...m.prices, [id]: toPrice(price) } } : m
      ),
    })
    return ''
  }


  // Удалить вид ремонта везде (старые заказы не меняются)
  const removeRepair = (id) =>
    update((p) => {
      const base = { ...p.base }
      delete base[id]
      return {
        ...p,
        repairs: p.repairs.filter((r) => r.id !== id),
        base,
        models: p.models.map((m) => {
          const pr = { ...m.prices }
          delete pr[id]
          return { ...m, prices: pr }
        }),
      }
    })


  // ---------- Модели ----------
  const addModel = (name) => {
    const clean = name.trim()
    const cur = latest.current
    if (!clean) return 'Введите название модели'
    if (cur.models.some((m) => norm(m.name) === norm(clean))) {
      return 'Такая модель уже есть в прайсе'
    }
    commit({ ...cur, models: [...cur.models, { id: uid(), name: clean, prices: {} }] })
    return ''
  }


  const removeModel = (id) =>
    update((p) => ({ ...p, models: p.models.filter((m) => m.id !== id) }))


  // Пустое значение убирает цену (тогда берётся общая)
  const setModelPrice = (modelId, repairId, value) =>
    update((p) => ({
      ...p,
      models: p.models.map((m) => {
        if (m.id !== modelId) return m
        const next = { ...m.prices }
        if (isEmpty(value)) delete next[repairId]
        else next[repairId] = toPrice(value)
        return { ...m, prices: next }
      }),
    }))


  // ---------- Поиск цены ----------
  // Цена ремонта для устройства.
  // has = false, если цены нет ни у модели, ни в общем прайсе
  const priceFor = (device, repairId) => {
    const d = ' ' + norm(device) + ' '
    const candidates = prices.models
      .filter((m) => m.prices[repairId] !== undefined)
      .filter((m) => d.includes(' ' + norm(m.name) + ' '))
      .sort((a, b) => norm(b.name).length - norm(a.name).length)


    if (candidates.length > 0) {
      return { price: candidates[0].prices[repairId], model: candidates[0].name, has: true }
    }
    if (prices.base[repairId] !== undefined) {
      return { price: prices.base[repairId], model: '', has: true }
    }
    return { price: 0, model: '', has: false }
  }


  // Какие ремонты доступны для устройства (у которых есть цена)
  const repairsFor = (device) => prices.repairs.filter((r) => priceFor(device, r.id).has)


  return (
    <PricesContext.Provider
      value={{
        prices,
        ready,
        setBasePrice,
        addRepair,
        addRepairToModel,
        removeRepair,
        addModel,
        removeModel,
        setModelPrice,
        priceFor,
        repairsFor,
      }}
    >
      {children}
    </PricesContext.Provider>
  )
}


export const usePrices = () => useContext(PricesContext)