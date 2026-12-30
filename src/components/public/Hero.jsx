import { useState, useEffect } from 'react'
import { ArrowRight, Search, ShieldCheck, Clock, BadgeCheck, CheckCircle2 } from 'lucide-react'
import { site, demoSteps, demoOrders, scrollToId } from '../../data/site'

const perks = [
  { icon: ShieldCheck, text: `Гарантия ${site.guarantee}` },
  { icon: Clock, text: 'Цену назовём до начала ремонта' },
  { icon: BadgeCheck, text: 'Следите за статусом онлайн' },
]

export default function Hero() {
  const [idx, setIdx] = useState(0) // какой пример сейчас показан
  const [visible, setVisible] = useState(true) // для плавного появления и исчезновения
  const [shown, setShown] = useState(0) // сколько этапов уже «загорелось»

  const order = demoOrders[idx]

  // Смена карточек по очереди
  useEffect(() => {
    const hide = setTimeout(() => setVisible(false), 5600)
    const next = setTimeout(() => {
      setIdx((i) => (i + 1) % demoOrders.length)
      setVisible(true)
    }, 6000)
    return () => {
      clearTimeout(hide)
      clearTimeout(next)
    }
  }, [idx])

  // Этапы загораются один за другим
  useEffect(() => {
    setShown(0)
    const target = demoOrders[idx].step + 1
    let n = 0
    const timer = setInterval(() => {
      n += 1
      setShown(n)
      if (n >= target) clearInterval(timer)
    }, 500)
    return () => clearInterval(timer)
  }, [idx])

  const goTo = (i) => {
    setVisible(true)
    setIdx(i)
  }

  const badge = demoSteps[Math.max(shown - 1, 0)]

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-accent/5 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-2 md:py-24">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1.5 text-xs font-medium text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {site.tagline}
          </span>

          <h1 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">
            Починим вашу технику{' '}
            <span className="text-accent">быстро и с гарантией</span>
          </h1>

          <p className="mt-5 max-w-lg text-lg text-muted">
            Телефоны, ноутбуки, телевизоры, приставки, наушники и часы. Честная диагностика, понятные цены и статус ремонта онлайн.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => scrollToId('request')}
              className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-semibold text-black shadow-lg shadow-accent/25 transition hover:bg-accent-dark"
            >
              Оставить заявку
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => scrollToId('status')}
              className="flex items-center gap-2 rounded-xl border border-line bg-card px-6 py-3.5 font-medium transition hover:border-accent/50"
            >
              <Search size={18} className="text-accent" />
              Узнать статус
            </button>
          </div>

          <ul className="mt-10 grid gap-3">
            {perks.map((p) => {
              const Icon = p.icon
              return (
                <li key={p.text} className="flex items-center gap-3 text-sm text-muted">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Icon size={16} />
                  </span>
                  {p.text}
                </li>
              )
            })}
          </ul>
        </div>

        {/* Примеры ремонтов, сменяют друг друга */}
        <div className="relative animate-fade-up">
          <div
            className={`rounded-3xl border border-line bg-card p-6 shadow-2xl shadow-black/50 transition duration-500 ${
              visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-muted">Заказ</p>
                <p className="text-xl font-bold">{order.id}</p>
                <p className="mt-0.5 truncate text-sm text-muted">
                  {order.device} · {order.work}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent transition-all">
                {badge}
              </span>
            </div>

            <ul className="mt-6 grid gap-4">
              {demoSteps.map((label, i) => {
                const done = i < shown
                const current = i === shown - 1
                return (
                  <li key={label} className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-all duration-300 ${
                        done ? 'border-accent bg-accent text-black' : 'border-line text-muted'
                      } ${current ? 'ring-4 ring-accent/20' : ''}`}
                    >
                      {done ? <CheckCircle2 size={16} /> : i + 1}
                    </span>
                    <span className={`transition-colors duration-300 ${done ? 'text-white' : 'text-muted'}`}>
                      {label}
                    </span>
                  </li>
                )
              })}
            </ul>

            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${(shown / demoSteps.length) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">Пример: так клиент видит свой ремонт на сайте</p>
          </div>

          <div className="mt-4 flex justify-center gap-2">
            {demoOrders.map((o, i) => (
              <button
                key={o.id}
                onClick={() => goTo(i)}
                aria-label={`Пример ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === idx ? 'w-6 bg-accent' : 'w-2 bg-line hover:bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}