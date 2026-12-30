import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { masters } from '../../data/team'
import { deviceTypes } from '../../utils/format'

// Дата в формате для поля type="date" (гггг-мм-дд), через N дней от сегодня
function inputDate(daysFromNow) {
  const d = new Date()
  d.setDate(d.getDate() + daysFromNow)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

const makeEmpty = () => ({
  client: '',
  phone: '',
  type: 'phone',
  device: '',
  problem: '',
  price: '',
  deadline: inputDate(2),
})

const inputClass = (bad) =>
  `w-full rounded-xl border bg-bg px-3 py-2.5 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20 ${
    bad ? 'border-red-500/70' : 'border-line'
  }`

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-400">Заполните это поле</span>}
    </label>
  )
}

export default function NewOrderModal() {
  const { user } = useAuth()
  const { newOrderOpen, closeNewOrder, addOrder } = useOrders()
  const isDirector = user.role === 'director'

  const [form, setForm] = useState(makeEmpty)
  const [master, setMaster] = useState(masters[0].name)
  const [errors, setErrors] = useState({})

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleClose = () => {
    setForm(makeEmpty())
    setErrors({})
    closeNewOrder()
  }

  // Закрытие по клавише Esc
  useEffect(() => {
    if (!newOrderOpen) return
    const onKey = (e) => e.key === 'Escape' && handleClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!newOrderOpen) return null

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!form.client.trim()) err.client = true
    if (!form.phone.trim()) err.phone = true
    if (!form.device.trim()) err.device = true
    if (!form.problem.trim()) err.problem = true
    if (!form.deadline) err.deadline = true
    setErrors(err)
    if (Object.keys(err).length > 0) return

    addOrder({
      client: form.client.trim(),
      phone: form.phone.trim(),
      type: form.type,
      device: form.device.trim(),
      problem: form.problem.trim(),
      price: Number(form.price) || 0,
      deadline: new Date(form.deadline + 'T18:00:00').getTime(),
      master: isDirector ? master : user.name,
    })
    handleClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && handleClose()}
    >
      <form
        onSubmit={submit}
        className="max-h-[92vh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-2xl border border-line bg-card p-6 shadow-2xl shadow-black/60"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Новый заказ</h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-muted transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Имя клиента" error={errors.client}>
              <input
                value={form.client}
                onChange={(e) => set('client', e.target.value)}
                placeholder="Мария Иванова"
                className={inputClass(errors.client)}
              />
            </Field>
            <Field label="Телефон" error={errors.phone}>
              <input
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                placeholder="+7 900 000-00-00"
                className={inputClass(errors.phone)}
              />
            </Field>
          </div>

          <div>
            <span className="mb-1.5 block text-sm text-muted">Тип устройства</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {deviceTypes.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set('type', key)}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-3 text-xs transition ${
                    form.type === key
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-line text-muted hover:border-accent/50 hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Field label="Модель устройства" error={errors.device}>
            <input
              value={form.device}
              onChange={(e) => set('device', e.target.value)}
              placeholder="Например, iPhone 13"
              className={inputClass(errors.device)}
            />
          </Field>

          <Field label="Неисправность" error={errors.problem}>
            <textarea
              rows={3}
              value={form.problem}
              onChange={(e) => set('problem', e.target.value)}
              placeholder="Опишите, что случилось с устройством"
              className={inputClass(errors.problem)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Предварительная цена, ₽">
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="0"
                className={inputClass(false)}
              />
            </Field>

            <Field label="Срок готовности" error={errors.deadline}>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => set('deadline', e.target.value)}
                className={inputClass(errors.deadline)}
              />
            </Field>
          </div>

          {isDirector && (
            <Field label="Мастер">
              <select
                value={master}
                onChange={(e) => setMaster(e.target.value)}
                className={inputClass(false)}
              >
                {masters.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-line px-5 py-2.5 text-sm transition hover:border-white/30"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-black shadow-lg shadow-accent/20 transition hover:bg-accent-dark"
          >
            Создать заказ
          </button>
        </div>
      </form>
    </div>
  )
}