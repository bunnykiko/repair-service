// ---------- Услуги (сайт клиента) ----------
export const services = [
  { id: 1, icon: 'phone', title: 'Ремонт телефонов', desc: 'Замена экрана, аккумулятора, разъёмов, ремонт после воды', price: 'от 500 ₽' },
  { id: 2, icon: 'laptop', title: 'Ремонт ноутбуков', desc: 'Чистка, замена термопасты, матрицы, клавиатуры, SSD', price: 'от 800 ₽' },
  { id: 3, icon: 'tablet', title: 'Ремонт планшетов', desc: 'Стекло, дисплей, зарядка, программные неисправности', price: 'от 700 ₽' },
  { id: 4, icon: 'cpu', title: 'Компьютеры и ПК', desc: 'Диагностика, сборка, апгрейд, установка Windows', price: 'от 600 ₽' },
]

// ---------- Статусы заказов (CRM) ----------
export const statuses = {
  new: { label: 'Принят', badge: 'bg-sky-500/15 text-sky-400', bar: 'bg-sky-400' },
  diagnostics: { label: 'Диагностика', badge: 'bg-violet-500/15 text-violet-400', bar: 'bg-violet-400' },
  approval: { label: 'Согласование', badge: 'bg-yellow-500/15 text-yellow-400', bar: 'bg-yellow-400' },
  waiting_part: { label: 'Ждёт запчасть', badge: 'bg-orange-500/15 text-orange-400', bar: 'bg-orange-400' },
  repair: { label: 'В ремонте', badge: 'bg-accent/15 text-accent', bar: 'bg-accent' },
  ready: { label: 'Готов к выдаче', badge: 'bg-emerald-500/15 text-emerald-300', bar: 'bg-emerald-300' },
  done: { label: 'Выдан', badge: 'bg-neutral-500/15 text-neutral-400', bar: 'bg-neutral-500' },
}

// ---------- Заказы ----------
export const orders = [
  { id: 'A-1031', client: 'Мария Иванова', device: 'iPhone 12', problem: 'Разбит экран', master: 'Иван Соколов', status: 'repair', price: 6500, today: true },
  { id: 'A-1030', client: 'Олег Кузнецов', device: 'Lenovo IdeaPad 3', problem: 'Перегрев, чистка', master: 'Дмитрий Орлов', status: 'diagnostics', price: 1500, today: true },
  { id: 'A-1029', client: 'Светлана Белова', device: 'Samsung A52', problem: 'Не заряжается', master: 'Иван Соколов', status: 'waiting_part', price: 2200, today: true },
  { id: 'A-1028', client: 'Артём Волков', device: 'iPad Air 4', problem: 'Замена стекла', master: 'Елена Крылова', status: 'new', price: 5400, today: true },
  { id: 'A-1027', client: 'Наталья Орлова', device: 'ASUS VivoBook', problem: 'Замена SSD', master: 'Дмитрий Орлов', status: 'ready', price: 4800, today: false },
  { id: 'A-1026', client: 'Игорь Смирнов', device: 'Xiaomi Redmi Note 11', problem: 'Замена аккумулятора', master: 'Иван Соколов', status: 'ready', price: 1900, today: false },
  { id: 'A-1025', client: 'Ольга Дмитриева', device: 'MacBook Air M1', problem: 'Залитие жидкостью', master: 'Елена Крылова', status: 'approval', price: 9800, today: false },
  { id: 'A-1024', client: 'Павел Морозов', device: 'Honor 50', problem: 'Не включается', master: 'Иван Соколов', status: 'done', price: 3100, today: false },
  { id: 'A-1023', client: 'Анна Лебедева', device: 'HP Pavilion', problem: 'Переустановка Windows', master: 'Дмитрий Орлов', status: 'done', price: 1200, today: false },
  { id: 'A-1022', client: 'Сергей Попов', device: 'iPhone 11', problem: 'Замена разъёма зарядки', master: 'Елена Крылова', status: 'done', price: 2700, today: false },
]

// ---------- Выручка за неделю (для графика) ----------
export const revenue = [
  { day: 'Пн', value: 21000 },
  { day: 'Вт', value: 28500 },
  { day: 'Ср', value: 19800 },
  { day: 'Чт', value: 34200 },
  { day: 'Пт', value: 41000 },
  { day: 'Сб', value: 36500 },
  { day: 'Вс', value: 15200 },
]

// ---------- Лента активности ----------
export const activity = [
  { id: 1, text: 'Иван Соколов перевёл заказ A-1031 в статус «В ремонте»', time: '10 минут назад' },
  { id: 2, text: 'Новая заявка с сайта: Артём Волков, iPad Air 4', time: '35 минут назад' },
  { id: 3, text: 'Заказ A-1026 готов к выдаче', time: '1 час назад' },
  { id: 4, text: 'Елена Крылова ожидает согласования цены по заказу A-1025', time: '2 часа назад' },
  { id: 5, text: 'Заказ A-1024 выдан клиенту', time: 'Вчера' },
]