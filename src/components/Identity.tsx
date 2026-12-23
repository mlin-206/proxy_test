import { site } from '../content'

export function Wordmark() {
  return (
    <svg className="wordmark" viewBox="0 0 706 100" fill="currentColor" aria-hidden="true">
      <path d="M0 0H94a34 34 0 0 1 0 68H22v32H0V48h93a14 14 0 0 0 0-28H0Z" />
      <path d="M141 0h94a34 34 0 0 1 8 67l33 33h-30l-32-32h-51v32h-22V48h93a14 14 0 0 0 0-28h-93Z" />
      <path
        fillRule="evenodd"
        d="M332 0h45a50 50 0 0 1 0 100h-45a50 50 0 0 1 0-100Zm1 20a30 30 0 0 0 0 60h43a30 30 0 0 0 0-60Z"
      />
      <path d="M430 0h32l107 100h-32ZM430 100l48-45 16 15-32 30ZM505 30l32-30h32l-48 45Z" />
      <path d="M569 0h30l39 43 38-43h30l-57 62v38h-23V62Z" />
    </svg>
  )
}
export function Brand() {
  return (
    <a href="#home" className="brand" aria-label="PROXY CSE home">
      <img src="/mark.svg" alt="" />
      <span>
        <Wordmark />
        <small>CSE</small>
      </span>
    </a>
  )
}

export function DisplayMark() {
  return (
    <svg
      className="wordmark"
      aria-hidden="true"
      viewBox="0 0 620 104"
      fill="none"
      stroke="currentColor"
      strokeWidth="11.5"
    >
      <path d="M0 7H80a23 23 0 0 1 0 46H6v50" />
      <path d="M128 7h80a23 23 0 0 1 0 46H134v50m74-50a23 23 0 0 1 23 23v27" />
      <path d="M306 6a46 46 0 1 0 .1 0Z" />
      <path d="M373 3l99 98M472 3l-99 98" />
      <path d="M496 1a59 54 0 0 0 118 0M555 55v48" />
    </svg>
  )
}
export function Title() {
  return (
    <h1 aria-label={'PROXY ' + site.edition}>
      <DisplayMark />
      <sup>{site.edition}</sup>
    </h1>
  )
}
