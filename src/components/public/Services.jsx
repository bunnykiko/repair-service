import { useState } from 'react'
import {
  Smartphone,
  Laptop,
  Tablet,
  Tv,
  Gamepad2,
  Headphones,
  Watch,
  Wrench,
} from 'lucide-react'
import { services, works, howItWorks } from '../../data/site'

const icons = { Smartphone, Laptop, Tablet, Tv, Gamepad2, Headphones, Watch, Wrench }

function ServiceCard({ s }) {
  const [failed, setFailed] = useState(false)
  const Icon = icons[s.icon] || Wrench
  const hasPhoto = s.photo && !failed

  return (
    <div className="group overflow-hidden rounded-2xl border border-line bg-card transition hover:-translate-y-1 hover:border-accent/40">
      {hasPhoto && (
        <div className="h-36 overflow-hidden">
          <img
            src={import.meta.env.BASE_URL + s.photo}
            alt={s.title}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="p-5">
        {!hasPhoto && (
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-black">
            <Icon size={22} strokeWidth={1.7} />
          </span>
        )}
        <h3 className={`font-semibold ${hasPhoto ? '' : 'mt-4'}`}>{s.title}</h3>
        <p className="mt-1.5 text-sm text-muted">{s.text}</p>
      </div>
    </div>
  )
}

export default function Services() {
  return (
    <>
      <section id="services" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold md:text-3xl">Что мы ремонтируем</h2>
        <p className="mt-2 max-w-xl text-muted">
          Цифровая техника любых популярных марок. Если не нашли своё устройство — всё равно пишите.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <ServiceCard key={s.title} s={s} />
          ))}
        </div>

        <div className="mt-8">
          <p className="text-sm text-muted">Типовые работы</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {works.map((w) => (
              <span
                key={w}
                className="rounded-full border border-line bg-card px-4 py-2 text-sm transition hover:border-accent/40 hover:text-accent"
              >
                {w}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-bold md:text-3xl">Как мы работаем</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {howItWorks.map((s, i) => (
            <div key={s.title} className="relative rounded-2xl border border-line bg-card p-5">
              <span className="text-4xl font-bold text-accent/30">0{i + 1}</span>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}