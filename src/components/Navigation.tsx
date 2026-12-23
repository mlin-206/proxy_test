import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Brand } from './Identity'

const links = ['Home', 'About', 'Events', 'Glimpses', 'Pre-events', 'Sponsors']
export function Navigation() {
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [scroll, setScroll] = useState(false)
  const [active, setActive] = useState('home')
  useEffect(() => {
    const sections = [...document.querySelectorAll('section[id]')]
    function update() {
      setScroll(window.scrollY > 32)
      setActive(
        sections.filter((s) => s.getBoundingClientRect().top < window.innerHeight * 0.36).pop()?.id ||
          'home',
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    if (!open) return
    document.querySelector<HTMLAnchorElement>('#menu a')?.focus({ preventScroll: true })
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
      }
    }
    const outside = (e: Event) => {
      if (!(e.target as Element).closest('header')) setOpen(false)
    }
    document.addEventListener('focusin', outside)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return (
    <header
      className={(scroll ? 'scrolled ' : '') + (open ? 'open' : '')}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) setOpen(false)
      }}
    >
      <Brand />
      <nav id="menu" aria-label="Main">
        {links.map((label) => (
          <a
            key={label}
            href={'#' + label.toLowerCase()}
            aria-current={active === label.toLowerCase() ? 'location' : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
      <a href="#contact" className="button outline">
        Contact Us <ArrowUpRight size={17} />
      </a>
      <button
        ref={trigger}
        className="menu-button circle"
        aria-controls="menu"
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  )
}
