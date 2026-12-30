import { Link, useNavigate } from 'react-router-dom'
import { Wrench, Crown, Hammer, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const roles = [
  { key: 'director', title: 'Директор', desc: 'Все заказы, сотрудники, финансы', icon: Crown },
  { key: 'master', title: 'Мастер', desc: 'Свои заказы и статистика', icon: Hammer },
]

const features = [
  'Все заказы и статусы в одном месте',
  'Учёт запчастей и склада',
  'Отчёты по выручке для директора',
  'Уведомления о новых заявках',
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const enter = (role) => {
    login(role)
    navigate('/crm')
  }

  return (
    <div className="flex min-h-screen bg-bg p-3 sm:p-4">
      {/* Левая зелёная панель */}
      <div className="relative hidden w-[420px] shrink-0 flex-col overflow-hidden rounded-3xl bg-linear-to-b from-accent to-accent-dark p-10 text-black lg:flex">
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-white/15" />
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-white/15" />

        <div className="flex items-center gap-3 text-xl font-bold">
          <span className="rounded-xl bg-black p-2 text-accent">
            <Wrench size={20} />
          </span>
          ТехМастер
        </div>

        <h2 className="mt-16 text-3xl font-bold leading-tight">
          Добро пожаловать в рабочий кабинет
        </h2>
        <p className="mt-3 text-black/70">Управляйте ремонтами быстро и без бумажной рутины.</p>

        <ul className="mt-10 space-y-4">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-3 text-sm font-medium">
              <CheckCircle2 size={20} className="shrink-0" />
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* Правая часть */}
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md animate-fade-up">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted transition hover:text-accent"
          >
            <ArrowLeft size={16} />
            На сайт
          </Link>

          <h1 className="text-3xl font-bold">
            Вход в <span className="text-accent">CRM</span>
          </h1>
          <p className="mt-2 text-sm text-muted">
            Демо-версия. Выберите роль, чтобы посмотреть интерфейс.
          </p>

          <div className="mt-8 space-y-3">
            {roles.map(({ key, title, desc, icon: Icon }) => (
              <button
                key={key}
                onClick={() => enter(key)}
                className="group flex w-full items-center gap-4 rounded-2xl border border-line bg-card p-4 text-left transition hover:border-accent hover:bg-accent/5"
              >
                <span className="rounded-xl bg-accent/15 p-3 text-accent">
                  <Icon size={22} />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-sm text-muted">{desc}</span>
                </span>
                <ArrowRight
                  size={18}
                  className="text-muted transition group-hover:translate-x-1 group-hover:text-accent"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}