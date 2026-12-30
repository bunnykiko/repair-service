import { Star } from 'lucide-react'
import { reviews } from '../../data/site'

export default function Reviews() {
  const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)

  return (
    <section id="reviews" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">Отзывы клиентов</h2>
          <p className="mt-2 text-muted">Что говорят те, кто уже у нас ремонтировался.</p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-card px-4 py-2.5">
          <Star size={20} className="fill-amber-400 text-amber-400" />
          <span className="text-xl font-bold">{avg}</span>
          <span className="text-sm text-muted">· {reviews.length} отзыва</span>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reviews.map((r) => (
          <div key={r.name} className="flex flex-col rounded-2xl border border-line bg-card p-5">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={16}
                  className={n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-line'}
                />
              ))}
            </div>
            <p className="mt-3 flex-1 text-sm">{r.text}</p>
            <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
                {r.name[0]}
              </span>
              <div>
                <p className="text-sm font-medium">{r.name}</p>
                <p className="text-xs text-muted">{r.device}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}