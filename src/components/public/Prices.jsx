import { ArrowRight, Info } from 'lucide-react'
import { usePrices } from '../../context/PricesContext'

const fmt = (n) => Number(n).toLocaleString('ru-RU') + ' ₽'

const hasValue = (v) => v !== undefined && v !== null && v !== '' && !Number.isNaN(Number(v))

export default function Prices({ onPick }) {
  const { prices } = usePrices()

  // Для каждого ремонта берём самую низкую цену из прайс-листа: «от ...»
  const rows = prices.repairs
    .map((r) => {
      const values = [prices.base?.[r.id], ...prices.models.map((m) => m.prices?.[r.id])]
        .filter(hasValue)
        .map(Number)
      return { id: r.id, title: r.title, price: values.length ? Math.min(...values) : null }
    })
    .filter((r) => r.price !== null)

  return (
    <section id="prices" className="scroll-mt-20 border-y border-line bg-card/40">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold md:text-3xl">Ориентировочные цены</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">
            Окончательную стоимость назовём после диагностики: она зависит от модели и характера поломки.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-card">
          <div className="flex items-center justify-between border-b border-line bg-bg/50 px-5 py-3 text-xs uppercase tracking-wide text-muted">
            <span>Вид ремонта</span>
            <span>Стоимость</span>
          </div>

          {rows.length === 0 && (
            <p className="p-6 text-sm text-muted">Цены уточняйте по телефону или оставьте заявку.</p>
          )}

          {rows.map((r) => (
            <button
              key={r.id}
              onClick={() => onPick(r.title)}
              className="group flex w-full items-center justify-between gap-4 border-b border-line/60 px-5 py-4 text-left transition last:border-0 hover:bg-accent/5"
            >
              <span className="font-medium">{r.title}</span>
              <span className="flex items-center gap-3">
                <span className="font-semibold text-accent">
                  {r.price === 0 ? 'Бесплатно' : `от ${fmt(r.price)}`}
                </span>
                <ArrowRight
                  size={16}
                  className="text-muted opacity-0 transition group-hover:translate-x-1 group-hover:text-accent group-hover:opacity-100"
                />
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-line bg-card p-4 text-sm text-muted">
          <Info size={18} className="mt-0.5 shrink-0 text-accent" />
          <p>
            Ремонт телевизоров, приставок, наушников, часов и другой техники оценивается индивидуально — стоимость назовём после диагностики.
          </p>
        </div>
        <p className="mt-3 text-center text-xs text-muted">Нажмите на ремонт, чтобы сразу оставить заявку.</p>
      </div>
    </section>
  )
}