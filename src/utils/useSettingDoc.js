import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabase'

export function useSettingDoc(key, { initial, makeDefaults, normalize, onApply }) {
  const [value, setValue] = useState(initial)
  const [ready, setReady] = useState(false)
  const latest = useRef(initial)
  const lastLocal = useRef(0) // когда пользователь в последний раз менял данные здесь
  const timer = useRef(null)

  // свежие функции без пересоздания подписки
  const opts = useRef({})
  opts.current = {
    makeDefaults,
    normalize: normalize || ((v) => v),
    onApply: onApply || (() => {}),
  }

  const applyRemote = (raw) => {
    const next = opts.current.normalize(raw)
    opts.current.onApply(next)
    latest.current = next
    setValue(next)
    setReady(true)
  }

  useEffect(() => {
    let alive = true

    const load = async () => {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', key)
        .maybeSingle()
      if (!alive) return
      if (error) {
        console.error('Не удалось прочитать настройки ' + key + ':', error)
        return
      }
      if (data) {
        if (Date.now() - lastLocal.current > 2000) applyRemote(data.value)
        else setReady(true)
      } else {
        // в базе ещё нет: создаём стартовый документ
        const defaults = opts.current.makeDefaults()
        const res = await supabase
          .from('settings')
          .upsert({ key, value: defaults }, { onConflict: 'key', ignoreDuplicates: true })
        if (res.error) console.error('Не удалось создать настройки ' + key + ':', res.error)
        if (alive) applyRemote(defaults)
      }
    }

    load()

    const channel = supabase
      .channel('settings-' + key)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, (payload) => {
        const row = payload.new
        if (!row || row.key !== key || !row.value) return
        // если мы сами только что меняли данные, не затираем их «эхом»
        if (Date.now() - lastLocal.current < 2000) return
        applyRemote(row.value)
      })
      .subscribe()

    return () => {
      alive = false
      supabase.removeChannel(channel)
    }
  }, [key])

  // Сохранить новый вариант: сразу на экране, в базу через 0,4 секунды
  const commit = (next) => {
    lastLocal.current = Date.now()
    opts.current.onApply(next)
    latest.current = next
    setValue(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      const { error } = await supabase.from('settings').upsert({ key, value: next })
      if (error) console.error('Ошибка записи настроек ' + key + ':', error)
    }, 400)
  }

  const update = (fn) => commit(fn(latest.current))

  return { value, ready, latest, commit, update }
}