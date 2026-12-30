import { useState } from 'react'
import { UserCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { masters } from '../../data/team'

// Кнопка «Принять в работу» (мастер) или выбор мастера (директор)
export default function AssignBox({ order }) {
  const { user } = useAuth()
  const { acceptOrder } = useOrders()
  const [master, setMaster] = useState(masters[0].name)

  if (user.role === 'master') {
    return (
      <div onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => acceptOrder(order.id, user.name)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
        >
          <UserCheck size={16} />
          Принять в работу
        </button>
      </div>
    )
  }

  return (
    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
      <select
        value={master}
        onChange={(e) => setMaster(e.target.value)}
        className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none focus:border-accent"
      >
        {masters.map((m) => (
          <option key={m.id} value={m.name}>
            {m.name}
          </option>
        ))}
      </select>
      <button
        onClick={() => acceptOrder(order.id, master)}
        className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-accent-dark"
      >
        Назначить
      </button>
    </div>
  )
}