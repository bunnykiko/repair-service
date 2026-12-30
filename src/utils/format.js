import { Smartphone, Laptop, Tablet, Monitor } from 'lucide-react'

export const money = (n) => Number(n).toLocaleString('ru-RU') + ' ₽'

export const deviceTypes = [
  { key: 'phone', label: 'Телефон', icon: Smartphone },
  { key: 'laptop', label: 'Ноутбук', icon: Laptop },
  { key: 'tablet', label: 'Планшет', icon: Tablet },
  { key: 'pc', label: 'Компьютер', icon: Monitor },
]

export const deviceIcon = (type) =>
  deviceTypes.find((t) => t.key === type)?.icon ?? Laptop

export const formatDate = (ts) =>
  new Date(ts).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

// Только день: «14 июня»
export const formatDay = (ts) =>
  new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })

// Начало дня (00:00) в миллисекундах
export const startOfDay = (ts) => {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

// Ключ дня, чтобы группировать заказы в календаре
export const dayKey = (ts) => new Date(ts).toDateString()