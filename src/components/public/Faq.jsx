import { useState } from 'react'
import { Plus } from 'lucide-react'
import { faq } from '../../data/site'

export default function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="scroll-mt-20 border-t border-line bg-card/40">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold md:text-3xl">Частые вопросы</h2>

        <div className="mt-8 grid gap-3">
          {faq.map((item, i) => {
            const isOpen = open === i
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border bg-card transition ${
                  isOpen ? 'border-accent/40' : 'border-line'
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-medium">{item.q}</span>
                  <Plus
                    size={20}
                    className={`shrink-0 text-accent transition-transform ${isOpen ? 'rotate-45' : ''}`}
                  />
                </button>
                {isOpen && (
                  <p className="animate-fade-up px-5 pb-5 text-sm text-muted">{item.a}</p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}