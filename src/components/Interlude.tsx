export function Interlude({ index }: { index: number }) {
  return (
    <div className={'interlude form-' + index} aria-hidden="true">
      <span>+</span>
      <i />
      <span>+</span>
      <svg viewBox="0 0 800 180" preserveAspectRatio="none" fill="none">
        {Array.from({ length: 24 }, (_, i) => {
          const y = 90 + (i - 12) * 5
          const bend = Math.sin(i * 0.11 + index) * 110
          return (
            <path
              key={i}
              d={`M0 ${y} C260 ${y + bend} 540 ${180 - y - bend} 800 ${y}`}
              stroke={i % 3 ? '#3c9994' : '#ff8633'}
            />
          )
        })}
      </svg>
    </div>
  )
}
