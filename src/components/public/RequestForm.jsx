import { useState, useEffect } from 'react'
import { Send, CheckCircle2 } from 'lucide-react'
import { useOrders } from '../../context/OrdersContext'
import { scrollToId } from '../../data/site'

const empty = { client: '', phone: '', device: '', problem: '' }

const inputCls =
  'w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20'

// Тип для CRM определяем по тому, что написал клиент
const detectType = (text) => {
  const t = text.toLowerCase()
  if (/ноут|laptop|macbook|acer|asus|lenovo|\bhp\b|dell|msi|компьютер|пк\b/.test(t)) return 'Ноутбук'
  if (/телефон|iphone|айфон|samsung|самсунг|xiaomi|redmi|poco|honor|huawei|realme|pixel|смартфон|galaxy/.test(t)) return 'Телефон'
  return 'Другое'
}

export default function RequestForm({ prefill, onCreated }) {
  const { addOrder } = useOrders()
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [doneId, setDoneId] = useState(null)
  const [sent, setSent] = useState(false)

  // Клиент нажал на цену — добавляем ремонт в описание проблемы
  useEffect(() => {
    if (prefill?.problem) {
      setSent(false)
      const p = prefill.problem
      setForm((f) => {
        if (!f.problem) return { ...f, problem: p }
        if (f.problem.toLowerCase().includes(p.toLowerCase())) return f
        return { ...f, problem: `${f.problem}, ${p.toLowerCase()}` }
      })
    }
  }, [prefill])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    setError('')
    const digits = form.phone.replace(/\D/g, '')
    if (!form.client.trim()) return setError('Укажите, как к вам обращаться')
    if (digits.length < 10) return setError('Проверьте номер телефона')
    if (!form.device.trim()) return setError('Напишите, что нужно отремонтировать')

    try {
      const res = addOrder({
        client: form.client.trim(),
        phone: form.phone.trim(),
        type: detectType(form.device),
        device: form.device.trim(),
        problem: form.problem.trim() || 'Не указано',
        master: '',
        price: 0,
      })
      const id = typeof res === 'string' ? res : res?.id || null
      setDoneId(id)
      setSent(true)
      setForm(empty)
      if (id && onCreated) onCreated(id)
    } catch (err) {
      setError('Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.')
    }
  }

  return (
    <section id="request" className="scroll-mt-20 border-y border-line bg-card/40">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">Оставьте заявку</h2>
          <p className="mt-2 max-w-md text-muted">
            Расскажите, что случилось, — мы свяжемся с вами, назовём цену и срок. Это ни к чему вас не обязывает.
          </p>
          <ul className="mt-6 grid gap-3 text-sm text-muted">
            <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-accent" /> Перезвоним в рабочее время</li>
            <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-accent" /> Номер заказа сразу после отправки</li>
            <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-accent" /> Статус можно проверять на сайте</li>
          </ul>
        </div>

        <div className="rounded-3xl border border-line bg-card p-6">
          {sent ? (
            <div className="animate-fade-up py-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
                <CheckCircle2 size={30} />
              </span>
              <h3 className="mt-4 text-xl font-bold">Заявка принята!</h3>
              {doneId && (
                <p className="mt-2 text-muted">
                  Номер вашего заказа: <span className="font-semibold text-accent">{doneId}</span>
                </p>
              )}
              <p className="mt-1 text-sm text-muted">Мы скоро свяжемся с вами.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {doneId && (
                  <button
                    onClick={() => scrollToId('status')}
                    className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-accent-dark"
                  >
                    Посмотреть статус
                  </button>
                )}
                <button
                  onClick={() => setSent(false)}
                  className="rounded-xl border border-line px-5 py-2.5 text-sm transition hover:border-accent/50"
                >
                  Новая заявка
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={form.client} onChange={set('client')} placeholder="Ваше имя" className={inputCls} />
                <input value={form.phone} onChange={set('phone')} placeholder="Телефон" inputMode="tel" className={inputCls} />
              </div>

              <input
                value={form.device}
                onChange={set('device')}
                placeholder="Что ремонтируем? Например: iPhone 12, PlayStation 5, наушники Sony"
                className={inputCls}
              />

              <textarea
                value={form.problem}
                onChange={set('problem')}
                rows={3}
                placeholder="Что случилось? Например: разбит экран, не включается"
                className={`${inputCls} resize-none`}
              />

              {error && <p className="text-sm text-red-400">{error}</p>}

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-accent py-3.5 font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
              >
                <Send size={17} />
                Отправить заявку
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}