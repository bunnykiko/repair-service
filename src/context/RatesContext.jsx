import { createContext, useContext } from 'react'
import { useSettingDoc } from '../utils/useSettingDoc'
import { masters } from '../data/team'
import { salaryPercent } from '../data/shop'


const RatesContext = createContext(null)


const clamp = (n) => Math.min(100, Math.max(0, Math.round(Number(n) || 0)))


// Стартовые данные (записываются в базу один раз)
function makeDefaults() {
  return {
    masters: Object.fromEntries(masters.map((m) => [m.name, salaryPercent])),
    repairs: {},
    team: masters.map((m) => ({ ...m })),
  }
}

const normalize = (d) => ({
  masters: d.masters || {},
  repairs: d.repairs || {},
  team: d.team || masters.map((m) => ({ ...m })),
})

// Остальные страницы берут список мастеров из data/team.js.
// Поэтому подменяем содержимое этого списка тем, что лежит в базе.
function applyTeam(rates) {
  masters.splice(0, masters.length, ...rates.team)
}


export function RatesProvider({ children }) {
  const { value: rates, commit, update, latest } = useSettingDoc('rates', {
    initial: makeDefaults(),
    makeDefaults,
    normalize,
    onApply: applyTeam,
  })


  const setMasterPercent = (name, value) =>
    update((r) => ({ ...r, masters: { ...r.masters, [name]: clamp(value) } }))


  const setRepairRate = (title, value) =>
    update((r) => ({ ...r, repairs: { ...r.repairs, [title]: clamp(value) } }))


  const clearRepairRate = (title) =>
    update((r) => {
      const next = { ...r.repairs }
      delete next[title]
      return { ...r, repairs: next }
    })


  const resetRepairRates = () => update((r) => ({ ...r, repairs: {} }))


  // Добавить мастера. Возвращает текст ошибки или пустую строку
  const addMaster = (name, percent) => {
    const clean = name.trim()
    const cur = latest.current
    if (!clean) return 'Введите имя сотрудника'
    if (cur.team.some((m) => m.name.toLowerCase() === clean.toLowerCase())) {
      return 'Сотрудник с таким именем уже есть'
    }
    commit({
      ...cur,
      team: [...cur.team, { id: 'm' + Date.now(), name: clean }],
      masters: { ...cur.masters, [clean]: clamp(percent) },
    })
    return ''
  }


  // Удалить мастера. Его процент остаётся в базе, чтобы старые начисления не изменились
  const removeMaster = (name) =>
    update((r) => ({ ...r, team: r.team.filter((m) => m.name !== name) }))


  return (
    <RatesContext.Provider
      value={{
        rates,
        setMasterPercent,
        setRepairRate,
        clearRepairRate,
        resetRepairRates,
        addMaster,
        removeMaster,
      }}
    >
      {children}
    </RatesContext.Provider>
  )
}


export const useRates = () => useContext(RatesContext)