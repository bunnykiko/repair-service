// ---------- Мастера ----------
export const masters = [
  { id: 1, name: 'Иван Соколов', role: 'Телефоны', online: true },
  { id: 2, name: 'Дмитрий Орлов', role: 'Ноутбуки и ПК', online: true },
  { id: 3, name: 'Елена Крылова', role: 'Планшеты и Apple', online: false },
]

// ---------- Уведомления ----------
// type: new | ready | warn
export const notifications = [
  { id: 1, type: 'new', text: 'Новая заявка с сайта: Артём Волков, iPad Air 4', time: '5 минут назад', unread: true },
  { id: 2, type: 'ready', text: 'Заказ A-1026 готов к выдаче', time: '1 час назад', unread: true },
  { id: 3, type: 'warn', text: 'Заказ A-1025: клиент ещё не согласовал цену', time: '2 часа назад', unread: true },
  { id: 4, type: 'new', text: 'Новая заявка с сайта: Мария Иванова, iPhone 12', time: 'Вчера', unread: false },
]