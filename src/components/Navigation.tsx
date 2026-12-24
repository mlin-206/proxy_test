import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Brand } from './Identity'

const links = ['Home', 'About', 'Events', 'Glimpses', 'Pre-events', 'Sponsors', 'Contact']
export function Navigation() {
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [scroll, setScroll] = useState(false)
  const [active, setActive] = useState('home')
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('#home, main section[id]')]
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
  useLayoutEffect(() => {
    if (!open) return
    const root = document.documentElement
    const page = document.querySelector('main')
    const y = window.scrollY
    root.classList.add('menu-open')
    page?.setAttribute('inert', '')
    document.body.style.top = `-${y}px`
    document.querySelector<HTMLAnchorElement>('#menu a')?.focus({ preventScroll: true })
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
        return
      }
      if (e.key !== 'Tab') return
      const items = [
        ...document.querySelectorAll<HTMLElement>('header a[href], header button'),
      ].filter((el) => el.getClientRects().length > 0)
      const first = items[0]
      const last = items.at(-1)
      if (!first || !last) return
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    const outside = (e: Event) => {
      if (!(e.target as Element).closest('header')) setOpen(false)
    }
    document.addEventListener('focusin', outside)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('keydown', close)
    return () => {
      root.classList.remove('menu-open')
      page?.removeAttribute('inert')
      document.body.style.top = ''
      window.scrollTo(0, y)
      window.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return (
    <header
      className={(scroll ? 'scrolled ' : '') + (open ? 'open' : '')}
      onClick={(e) => {
        const link = (e.target as Element).closest<HTMLAnchorElement>('a')
        if (!link || !open) return
        const href = link.getAttribute('href') || ''
        if (!href.startsWith('#')) {
          setOpen(false)
          return
        }
        e.preventDefault()
        setOpen(false)
        requestAnimationFrame(() => {
          history.pushState(null, '', href)
          document.getElementById(href.slice(1))?.scrollIntoView()
        })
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
