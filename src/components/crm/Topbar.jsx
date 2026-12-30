import { useState, useRef, useEffect } from 'react'
import { Search, Bell, Plus, ClipboardList, PackageCheck, AlertCircle, CheckCheck } from 'lucide-react'
import { notifications as initialNotifications } from '../../data/team'
import { useOrders } from '../../context/OrdersContext'


const typeStyles = {
  new: { icon: ClipboardList, color: 'bg-accent/15 text-accent' },
  ready: { icon: PackageCheck, color: 'bg-sky-500/15 text-sky-400' },
  warn: { icon: AlertCircle, color: 'bg-amber-500/15 text-amber-400' },
}


export default function Topbar() {
  const { openNewOrder } = useOrders()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(initialNotifications)
  const ref = useRef(null)


  const unread = items.filter((n) => n.unread).length


  // Закрываем панель при клике вне её
  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])


  const markAllRead = () => setItems(items.map((n) => ({ ...n, unread: false })))


  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur md:gap-4 md:px-6">
      <div className="relative w-full max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          placeholder="Поиск по заказам, клиентам..."
          className="w-full rounded-xl border border-line bg-card py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
      </div>


      <div className="flex shrink-0 items-center gap-3">
        <button
          onClick={openNewOrder}
          className="hidden items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark sm:flex"
        >
          <Plus size={16} />
          Новый заказ
        </button>


        {/* Уведомления */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen(!open)}
            className={`relative rounded-xl border p-2.5 transition ${
              open
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-line bg-card text-muted hover:text-accent'
            }`}
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-black">
                {unread}
              </span>
            )}
          </button>


          {open && (
            <div className="fixed left-4 right-4 top-[4.25rem] animate-fade-up overflow-hidden rounded-2xl border border-line bg-card shadow-2xl shadow-black/60 sm:absolute sm:left-auto sm:right-0 sm:top-14 sm:w-96">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <p className="font-semibold">Уведомления</p>
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs text-accent transition hover:underline"
                >
                  <CheckCheck size={14} />
                  Прочитать все
                </button>
              </div>


              <ul className="max-h-[60vh] overflow-y-auto sm:max-h-96">
                {items.map((n) => {
                  const { icon: Icon, color } = typeStyles[n.type]
                  return (
                    <li
                      key={n.id}
                      className={`flex gap-3 border-b border-line/60 px-4 py-3 last:border-0 ${
                        n.unread ? 'bg-accent/5' : ''
                      }`}
                    >
                      <span className={`h-9 w-9 shrink-0 rounded-full p-2 ${color}`}>
                        <Icon size={20} className="h-full w-full" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{n.text}</p>
                        <p className="mt-0.5 text-xs text-muted">{n.time}</p>
                      </div>
                      {n.unread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}