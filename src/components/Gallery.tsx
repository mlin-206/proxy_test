import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { site, number } from '../content'

export function Gallery() {
  const images = site.gallery
  const [index, setIndex] = useState(0)
  const rail = useRef<HTMLDivElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  if (images.length === 0) return null
  function select(target: number) {
    const i = (target + images.length) % images.length
    const track = rail.current!
    const slide = track.children[i] as HTMLElement
    track.scrollTo({
      left: slide.offsetLeft,
      behavior:
        modal.current?.open || matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
    })
    if (modal.current?.open) setIndex(i)
  }
  function update() {
    const track = rail.current!
    const i = Math.round(track.scrollLeft / ((track.children[1] as HTMLElement)?.offsetLeft || 1))
    setIndex(Math.max(0, Math.min(images.length - 1, i)))
  }
  const controls = (
    <div className="switcher">
      <span aria-live="polite">
        {number(index)} <b>/</b> {number(images.length - 1)}
      </span>
      <button className="circle" aria-label="Previous photo" onClick={() => select(index - 1)}>
        <ArrowLeft />
      </button>
      <button className="circle" aria-label="Next photo" onClick={() => select(index + 1)}>
        <ArrowRight />
      </button>
    </div>
  )
  return (
    <section
      id="glimpses"
      className="block reveal"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          select(index + (e.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div className="section-head">
        <div>
          <span className="micro label">Previous editions</span>
          <h2>Glimpses</h2>
        </div>
        {controls}
      </div>
      <div ref={rail} className="gallery" onScroll={update}>
        {images.map(({ src, caption }, i) => (
          <button
            key={src}
            onClick={() => {
              modal.current?.showModal()
              select(i)
            }}
            aria-label={'Enlarge photo — ' + caption}
          >
            <img src={src} alt={caption} loading="lazy" />
            <span className="circle">
              <Expand />
            </span>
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
          <img src={images[index].src} alt={images[index].caption} loading="lazy" />
          <figcaption>
            {images[index].caption} {controls}
          </figcaption>
        </figure>
      </dialog>
    </section>
  )
}
