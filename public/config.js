// Edit this file and refresh the page. Use paths from public/ or full https URLs.
// When publishing updates after a build, change dist/config.js or rebuild.
// Do not include private credentials here.
window.PROXY = {
  edition: '3.0',
  date: 'January 2027',
  location: 'GEC Thrissur',
  about:
    'PROXY is a three-day national technical festival hosted by the Department of Computer Science and Engineering at Government Engineering College, Thrissur.',
  intro:
    'Build a prototype overnight, pit your bot against a rival team, or bring your research to a new audience. The third edition brings them all to one campus.',
  stats: [
    ['1,500+', 'Registrations'],
    ['530+', 'Teams'],
    ['375+', 'Colleges'],
    ['₹1 Lakh', 'Prize pool'],
    ['100K+', 'Social media impressions'],
  ],

  // Categories are generated automatically. Leave registrationUrl empty for
  // email enquiries. Keep descriptions to one sentence.
  // Available art styles: fold, orbit, wave, knot, grid, pulse.
  events: [
    {
      title: '18-Hour Hackathon',
      category: 'Competitions',
      art: 'fold',
      description: 'Turn a problem into a working prototype with your team in 18 hours.',
      registrationUrl: '',
    },
    {
      title: 'Build and Battle',
      category: 'Competitions',
      art: 'grid',
      description: 'Train a bot and pit it against rival teams in head-to-head matches.',
      registrationUrl: '',
    },
    {
      title: 'Code Games',
      category: 'Competitions',
      art: 'wave',
      description: 'Team up to solve coding puzzles and logic challenges against the clock.',
      registrationUrl: '',
    },
  ],

  gallery: [
    {
      src: '/gallery/team.webp',
      preview: '/gallery/preview/team.webp',
      thumbnail: '/gallery/thumb/team.webp',
      caption: 'A team huddle between rounds',
    },
    {
      src: '/gallery/winners.webp',
      preview: '/gallery/preview/winners.webp',
      thumbnail: '/gallery/thumb/winners.webp',
      caption: 'Celebrating the winners',
    },
    {
      src: '/gallery/campus.webp',
      preview: '/gallery/preview/campus.webp',
      thumbnail: '/gallery/thumb/campus.webp',
      caption: 'After dark at PROXY ’22',
    },
    {
      src: '/gallery/alumni.webp',
      preview: '/gallery/preview/alumni.webp',
      thumbnail: '/gallery/thumb/alumni.webp',
      caption: 'The crew at Gloria Gopi Kumar Alumni Hall',
    },
    {
      src: '/gallery/stage.webp',
      preview: '/gallery/preview/stage.webp',
      thumbnail: '/gallery/thumb/stage.webp',
      caption: 'On stage at GEC Thrissur',
    },
    {
      src: '/gallery/crew.webp',
      preview: '/gallery/preview/crew.webp',
      thumbnail: '/gallery/thumb/crew.webp',
      caption: 'Behind PROXY ’22',
    },
    {
      src: '/gallery/hall.webp',
      preview: '/gallery/preview/hall.webp',
      thumbnail: '/gallery/thumb/hall.webp',
      caption: 'One last group photo',
    },
  ],

  // Add entries using the same structure as events when the schedule is ready.
  preEvents: [],
  preEventMessage:
    'The road to PROXY starts before festival week. Follow us for the first challenge and registration dates.',
  sponsorHeading: 'Past sponsors',
  sponsors: [
    { name: 'KeyValue', logo: '/partners/keyvalue.webp' },
    { name: 'QBurst', logo: '/partners/qburst.webp' },
    { name: 'SIDBI', logo: '/partners/sidbi.webp' },
    { name: 'RedTeam Hacker Academy', logo: '/partners/redteam.webp' },
  ],
  contact: {
    email: 'proxy.gecthrissur@gmail.com',
    address: 'Government Engineering College, Thrissur, Kerala',
    map: 'https://www.google.com/maps/search/?api=1&query=Government+Engineering+College+Thrissur',
    instagram: 'https://www.instagram.com/proxy.gec/',
    linkedin: 'https://www.linkedin.com/company/proxy-cse-gect/',
    coordinators: [
      { name: 'Akash K A', phone: '+91 75580 86673' },
      { name: 'Adwaith Aswan', phone: '+91 97780 31653' },
    ],
  },
}
