export function Heading({ children }: { children: string }) {
  return (
    <h2 aria-label={children}>
      {children.split(' ').map((word, index) => (
        <span className="title-word" key={index} aria-hidden="true">
          {Array.from(word).map((char, i) => (
            <span key={i} style={{ animationDelay: (index * 4 + i) * 0.037 + 's' }}>
              {char}
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}
