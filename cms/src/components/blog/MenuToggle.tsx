'use client'
import { useEffect, useState } from 'react'

export function MenuToggle() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    document.getElementById('mnav')?.classList.toggle('open', open)
  }, [open])
  return (
    <button
      className="nav__menu"
      aria-expanded={open}
      aria-controls="mnav"
      aria-label="Menu"
      onClick={() => setOpen((o) => !o)}
    >
      <span />
      <span />
    </button>
  )
}
