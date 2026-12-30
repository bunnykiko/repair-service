// Процент мастера от остатка (стоимость ремонта минус запчасть)
export const salaryPercent = 30

// Категории запчастей
export const partTypes = {
  battery: 'Аккумуляторы',
  screen: 'Дисплеи и стёкла',
  ssd: 'Накопители',
  connector: 'Разъёмы',
  other: 'Прочее',
}

// ---------- Склад ----------
// qty — остаток, min — порог «заканчивается», cost — закупочная цена
export const stockSeed = [
  { id: 1, name: 'Аккумулятор iPhone 11', type: 'battery', device: 'iPhone 11', qty: 4, min: 2, cost: 900 },
  { id: 2, name: 'Аккумулятор iPhone 12', type: 'battery', device: 'iPhone 12', qty: 3, min: 2, cost: 1100 },
  { id: 3, name: 'Аккумулятор Samsung A52', type: 'battery', device: 'Samsung A52', qty: 2, min: 2, cost: 800 },
  { id: 4, name: 'Аккумулятор Xiaomi Redmi Note 11', type: 'battery', device: 'Redmi Note 11', qty: 5, min: 2, cost: 650 },
  { id: 5, name: 'Аккумулятор Honor 50', type: 'battery', device: 'Honor 50', qty: 2, min: 2, cost: 1000 },
  { id: 6, name: 'Дисплей iPhone 12 (OLED)', type: 'screen', device: 'iPhone 12', qty: 2, min: 1, cost: 3800 },
  { id: 7, name: 'Дисплей Samsung A52', type: 'screen', device: 'Samsung A52', qty: 1, min: 2, cost: 2400 },
  { id: 8, name: 'Стекло с тачскрином iPad Air 4', type: 'screen', device: 'iPad Air 4', qty: 1, min: 1, cost: 3200 },
  { id: 9, name: 'Матрица ноутбука 15.6" FHD', type: 'screen', device: 'Универсальная', qty: 3, min: 1, cost: 2900 },
  { id: 10, name: 'SSD 256 ГБ 2.5" SATA', type: 'ssd', device: 'Универсальный', qty: 6, min: 2, cost: 1900 },
  { id: 11, name: 'SSD 512 ГБ M.2 NVMe', type: 'ssd', device: 'Универсальный', qty: 4, min: 2, cost: 3300 },
  { id: 12, name: 'Разъём зарядки iPhone 11', type: 'connector', device: 'iPhone 11', qty: 3, min: 2, cost: 450 },
  { id: 13, name: 'Разъём Type-C универсальный', type: 'connector', device: 'Универсальный', qty: 8, min: 3, cost: 120 },
  { id: 14, name: 'Разъём зарядки Samsung A52', type: 'connector', device: 'Samsung A52', qty: 0, min: 2, cost: 300 },
  { id: 15, name: 'Термопаста Arctic MX-4', type: 'other', device: 'Универсальная', qty: 10, min: 3, cost: 150 },
  { id: 16, name: 'Кулер Lenovo IdeaPad 3', type: 'other', device: 'Lenovo IdeaPad 3', qty: 0, min: 1, cost: 700 },
  { id: 17, name: 'Оперативная память 8 ГБ DDR4 SO-DIMM', type: 'other', device: 'Ноутбуки', qty: 5, min: 2, cost: 1500 },
]

// ---------- Каталог ремонтов ----------
// partType: null — запчасть не нужна, 'any' — любая со склада, остальное — категория запчасти
export const repairCatalog = [
  { id: 'diag', title: 'Диагностика', price: 300, partType: null },
  { id: 'battery', title: 'Замена аккумулятора', price: 2500, partType: 'battery' },
  { id: 'screen', title: 'Замена экрана / дисплея', price: 6000, partType: 'screen' },
  { id: 'connector', title: 'Замена разъёма зарядки', price: 1800, partType: 'connector' },
  { id: 'ssd', title: 'Замена SSD / накопителя', price: 3500, partType: 'ssd' },
  { id: 'clean', title: 'Чистка и замена термопасты', price: 1500, partType: 'other' },
  { id: 'windows', title: 'Переустановка Windows', price: 1200, partType: null },
  { id: 'water', title: 'Ремонт после залития', price: 3000, partType: null },
  { id: 'custom', title: 'Другое (указать вручную)', price: 0, partType: 'any' },
]

// ---------- Новые заявки (пока без мастера) ----------
export const incomingRequests = [
  {
    id: 'A-1033', client: 'Георгий Назаров', phone: '+7 931 640-12-55', type: 'phone',
    device: 'Samsung Galaxy S21', problem: 'Быстро разряжается', master: '',
    status: 'new', price: 2500, today: true, minutesAgo: 25, deadlineDays: 3,
  },
  {
    id: 'A-1032', client: 'Екатерина Ли', phone: '+7 977 301-48-20', type: 'laptop',
    device: 'Acer Aspire 5', problem: 'Не включается', master: '',
    status: 'new', price: 1500, today: true, minutesAgo: 70, deadlineDays: 4,
  },
]

// ---------- Выполненные работы в стартовых заказах ----------
export const seedWorks = {
  'A-1031': [
    { id: 's1', title: 'Замена экрана / дисплея', price: 6500, partId: 6, partName: 'Дисплей iPhone 12 (OLED)', partCost: 3800 },
  ],
  'A-1027': [
    { id: 's2', title: 'Замена SSD / накопителя', price: 4800, partId: 11, partName: 'SSD 512 ГБ M.2 NVMe', partCost: 3300 },
  ],
  'A-1026': [
    { id: 's3', title: 'Замена аккумулятора', price: 1900, partId: 4, partName: 'Аккумулятор Xiaomi Redmi Note 11', partCost: 650 },
  ],
  'A-1024': [
    { id: 's4', title: 'Диагностика', price: 300, partId: null, partName: '', partCost: 0 },
    { id: 's5', title: 'Замена аккумулятора', price: 2800, partId: 5, partName: 'Аккумулятор Honor 50', partCost: 1000 },
  ],
  'A-1023': [
    { id: 's6', title: 'Переустановка Windows', price: 1200, partId: null, partName: '', partCost: 0 },
  ],
  'A-1022': [
    { id: 's7', title: 'Замена разъёма зарядки', price: 2700, partId: 12, partName: 'Разъём зарядки iPhone 11', partCost: 450 },
  ],
}