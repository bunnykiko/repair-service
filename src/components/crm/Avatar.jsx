const palette = [
  'bg-emerald-500/20 text-emerald-300',
  'bg-sky-500/20 text-sky-300',
  'bg-violet-500/20 text-violet-300',
  'bg-amber-500/20 text-amber-300',
  'bg-rose-500/20 text-rose-300',
  'bg-teal-500/20 text-teal-300',
]

const sizes = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-14 w-14 text-lg',
}

export default function Avatar({ name = '', size = 'md', className = '' }) {
  const initials = name
    ? name
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
    : '?'

  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const color = name ? palette[hash % palette.length] : 'bg-white/10 text-neutral-400'

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size]} ${color} ${className}`}
    >
      {initials}
    </span>
  )
}