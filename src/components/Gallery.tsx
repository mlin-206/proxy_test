import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Expand, Pause, Play, X } from 'lucide-react'
import { site, number } from '../content'
import { Heading } from './Heading'
import './gallery.css'

function tilt(e: PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--tilt-x', (((e.clientY - top) / height - 0.5) * 2).toFixed(3))
  e.currentTarget.style.setProperty('--tilt-y', (((e.clientX - left) / width - 0.5) * 2).toFixed(3))
}

export function Gallery({ still }: { still: boolean }) {
  const images = site.gallery
  const [index, setIndex] = useState(0)
  const [play, setPlay] = useState(!still)
  const [visible, setVisible] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    if (still) setPlay(false)
  }, [still])
  useEffect(() => () => clearTimeout(settle.current), [])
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
    setIndex(i)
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
      <div
        className="archive"
        onPointerMove={tilt}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty('--tilt-x')
          e.currentTarget.style.removeProperty('--tilt-y')
        }}
      >
        {images.length > 1 &&
          [-1, 1].map((direction) => {
            const next = (index + images.length + direction) % images.length
            return (
              <button
                key={direction}
                className={'wing ' + (direction < 0 ? 'left' : 'right')}
                onClick={() => manual(next)}
                aria-label={'View photo ' + images[next].caption}
              >
                <img key={next} src={images[next].src} alt="" loading="lazy" />
              </button>
            )
          })}
        <div className="photo-index micro">
          {number(index)} / {number(images.length - 1)}
        </div>
        <div
          className="gallery"
          ref={track}
          onPointerDown={() => setPlay(false)}
          onScroll={(e) => {
            const el = e.currentTarget
            clearTimeout(settle.current)
            settle.current = setTimeout(() => {
              setIndex(
                Math.max(0, Math.min(images.length - 1, Math.round(el.scrollLeft / el.clientWidth))),
              )
            }, 140)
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
