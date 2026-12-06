"use client"
import { useEffect, useState } from 'react'
const PREFERENCE_KEY = 'can-lounge-atmosphere-v1'
export function useAtmosphere() {
  const [enabled, setEnabled] = useState(false)
  const [reduced, setReduced] = useState(true)
  const [visible, setVisible] = useState(true)
  const [preferenceError, setPreferenceError] = useState('')
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    function synchronizeMotion() { setReduced(preference.matches) }
    function synchronizeVisibility() { setVisible(!document.hidden) }
    try { setEnabled(localStorage.getItem(PREFERENCE_KEY) !== 'off') }
    catch { setEnabled(true) }
    synchronizeMotion(); synchronizeVisibility()
    preference.addEventListener('change', synchronizeMotion)
    document.addEventListener('visibilitychange', synchronizeVisibility)
    return () => {
      preference.removeEventListener('change', synchronizeMotion)
      document.removeEventListener('visibilitychange', synchronizeVisibility)
    }
  }, [])
  function toggleAtmosphere() {
    const next = !enabled
    setEnabled(next)
    try { localStorage.setItem(PREFERENCE_KEY, next ? 'on' : 'off') }
    catch { setPreferenceError('浏览器无法保存设置，本次切换仍然生效。') }
  }
  return { active: enabled && !reduced && visible, enabled, reduced, preferenceError, toggleAtmosphere }
}
