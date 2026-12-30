import { statuses } from '../../data/mockData'

export default function StatusBadge({ status }) {
  const s = statuses[status]
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${s.badge}`}>
      {s.label}
    </span>
  )
}