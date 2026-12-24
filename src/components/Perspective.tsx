import { Rotate3D } from 'lucide-react'

export function Perspective({ still }: { still: boolean }) {
  return (
    <div className="perspective world-stage" data-scene="arrival">
      <img src="/fold.webp" alt="" />
      {!still && (
        <button type="button" className="hyper-control micro" aria-label="Rotate the hypercube">
          <Rotate3D size={18} /> Rotate 4D
        </button>
      )}
    </div>
  )
}
