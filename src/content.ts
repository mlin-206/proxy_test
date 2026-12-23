export type FestivalEvent = {
  title: string
  category: string
  art: 'fold' | 'orbit' | 'wave' | 'grid' | 'knot' | 'pulse'
  description: string
  details?: [string, string][]
  registrationUrl?: string
}

interface Content {
  edition: string
  date: string
  location: string
  tagline: string
  about: string
  intro: string
  stats: [string, string][]
  events: FestivalEvent[]
  gallery: { src: string; caption: string }[]
  preEvents: FestivalEvent[]
  preEventMessage: string
  sponsorHeading: string
  sponsors: { name: string; logo: string }[]
  contact: {
    email: string
    address: string
    map: string
    instagram: string
    linkedin: string
    coordinators: { name: string; phone: string }[]
  }
}
declare global {
  interface Window {
    PROXY: Content
  }
}
export const site = window.PROXY
export const mailto = (subject: string) =>
  'mailto:' +
  site.contact.email +
  '?subject=' +
  encodeURIComponent('PROXY ' + site.edition + ' — ' + subject)
export const number = (index: number) => String(index + 1).padStart(2, '0')
