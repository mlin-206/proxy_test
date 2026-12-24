import { Rotate3D } from 'lucide-react'

export function Perspective({ still }: { still: boolean }) {
  return (
    <div className="perspective">
      <img src="/fold.webp" alt="" />
      {!still && (
        <button
          type="button"
          className="hyper-control micro"
          aria-label="Rotate the hypercube — drag, click, or use the arrow keys"
        >
          <Rotate3D size={18} /> Drag to turn 4D
        </button>
      )}
    </div>
  )
}
