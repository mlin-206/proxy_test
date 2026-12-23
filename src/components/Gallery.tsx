import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Expand, Pause, Play, X } from 'lucide-react'
import { site, number } from '../content'
import { Heading } from './Heading'
import './gallery.css'

const points = [
  [22, 245],
  [102, 167],
  [220, 51],
  [381, 20],
  [705, 44],
  [846, 212],
  [913, 302],
  [804, 477],
  [667, 511],
  [435, 538],
  [271, 500],
  [122, 402],
]
function Lattice() {
  return (
    <svg
      className="lattice"
      viewBox="0 0 940 560"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      {points.map(([x, y], i) => (
        <g key={i}>
          {[1, 2, 3, 5].map((step, j) => {
            const [u, v] = points[(i + step) % points.length]
            return (
              <line
                key={step}
                x1={x}
                y1={y}
                x2={u}
                y2={v}
                stroke={j % 2 ? '#fba164' : '#d5fffe'}
                strokeOpacity={j === 3 ? 0.23 : 0.49}
                pathLength={1}
                style={{ animationDelay: (i % 4) * 0.11 + 's' }}
              />
            )
          })}
          <circle cx={x} cy={y} r="3" fill="#ffe0b7" />
        </g>
      ))}
    </svg>
  )
}

export function Gallery({ still }: { still: boolean }) {
  const images = site.gallery
  const [index, setIndex] = useState(0)
  const [play, setPlay] = useState(!still)
  const [visible, setVisible] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (still) setPlay(false)
  }, [still])
  useEffect(() => {
    if (!track.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.45,
    })
    observer.observe(track.current)
    return () => observer.disconnect()
  }, [])
  function select(target: number) {
    const i = (target + images.length) % images.length
    const el = track.current!
    const instant = modal.current?.open || still || Math.abs(target - i) > 1
    el.scrollTo({ left: i * el.clientWidth, behavior: instant ? 'instant' : 'smooth' })
    if (instant) setIndex(i)
  }
  useEffect(() => {
    if (!play || !visible || images.length < 2) return
    const timer = setTimeout(() => select(index + 1), 5000)
    return () => clearTimeout(timer)
  }, [play, visible, index])
  if (!images.length) return null
  function manual(target: number) {
    setPlay(false)
    select(target)
  }
  const controls = (
    <div className="gallery-controls">
      <button className="circle" aria-label="Previous photo" onClick={() => manual(index - 1)}>
        <ArrowLeft />
      </button>
      <button className="circle" aria-label="Next photo" onClick={() => manual(index + 1)}>
        <ArrowRight />
      </button>
    </div>
  )
  return (
    <section
      id="glimpses"
      className="block reveal"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          manual(index + (e.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div className="archive-heading">
        <span>Moments from previous editions</span>
        <Heading>Glimpses</Heading>
      </div>
      <div className="archive">
        <Lattice />
        <div className="photo-index micro">
          {number(index)} / {number(images.length - 1)}
        </div>
        <div
          className="gallery"
          ref={track}
          onPointerDown={() => setPlay(false)}
          onScroll={(e) => {
            const el = e.currentTarget
            setIndex(
              Math.max(0, Math.min(images.length - 1, Math.round(el.scrollLeft / el.clientWidth))),
            )
          }}
        >
          {images.map(({ src, caption }, i) => (
            <button
              key={src}
              tabIndex={index === i ? 0 : -1}
              aria-label={'Enlarge photo — ' + caption}
              onClick={() => {
                modal.current?.showModal()
                manual(i)
              }}
            >
              <img src={src} alt={caption} loading="lazy" draggable={false} />
              <span className="circle">
                <Expand />
              </span>
            </button>
          ))}
        </div>
        <div className="archive-dots" aria-hidden="true">
          {images.map(({ src }, i) => (
            <i key={src} className={i === index ? 'current' : ''} />
          ))}
        </div>
        <div className="archive-actions">
          {controls}
          <button
            className="circle"
            aria-label={play ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => setPlay(!play)}
          >
            {play ? <Pause /> : <Play />}
          </button>
        </div>
      </div>
      <div className="filmstrip">
        {images.map(({ src, caption }, i) => (
          <button
            key={src}
            aria-label={'View ' + caption}
            aria-pressed={index === i}
            onClick={() => manual(i)}
          >
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={modal}
        aria-label="Festival photos"
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close()
        }}
      >
        <button
          className="circle dismiss"
          aria-label="Close viewer"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <figure>
          <img key={index} src={images[index].src} alt={images[index].caption} loading="lazy" />
          <figcaption>
            {images[index].caption} {controls}
          </figcaption>
        </figure>
      </dialog>
    </section>
  )
}
