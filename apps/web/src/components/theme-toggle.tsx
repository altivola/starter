import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCopy } from '@/lib/locale'
import { currentTheme, setTheme, type Theme } from '@/lib/theme'

export function ThemeToggle() {
  const [theme, setState] = useState<Theme>(currentTheme)
  const [busy, setBusy] = useState(false)
  const next = theme === 'dark' ? 'light' : 'dark'
  const t = useCopy()
  const label =
    next === 'dark' ? t('Pakai mode gelap', 'Switch to dark mode') : t('Pakai mode terang', 'Switch to light mode')
  function apply() {
    setTheme(next)
    setState(next)
  }
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={label}
      title={label}
      onClick={async (event) => {
        if (busy) return
        if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
        const box = event.currentTarget.getBoundingClientRect()
        const x = box.left + box.width / 2
        const y = box.top + box.height / 2
        const style = document.documentElement.style
        style.setProperty('--origin', `${x}px ${y}px`)
        style.setProperty('--reach', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
        setBusy(true)
        try {
          await document.startViewTransition(apply).finished
        } finally {
          setBusy(false)
        }
      }}
    >
      {theme === 'dark' ? <Moon /> : <Sun />}
    </Button>
  )
}
