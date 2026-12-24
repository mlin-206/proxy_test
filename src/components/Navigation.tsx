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
    let tops: { id: string; top: number }[] = []
    let frame = 0
    function update() {
      frame = 0
      setScroll(window.scrollY > 32)
      const marker = window.scrollY + window.innerHeight * 0.36
      setActive(tops.find(({ top }) => top < marker)?.id || 'home')
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function measure() {
      tops = sections.map((section) => ({
        id: section.id,
        top: window.scrollY + section.getBoundingClientRect().top,
      })).reverse()
      schedule()
    }
    const observer = new ResizeObserver(measure)
    sections.forEach((section) => observer.observe(section))
    const main = document.querySelector('main')
    if (main) observer.observe(main)
    measure()
    window.addEventListener('resize', measure, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', schedule)
    }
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
