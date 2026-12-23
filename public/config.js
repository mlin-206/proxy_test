// Edit this file and refresh the page. Use paths from public/ or full https URLs.
// When publishing updates after a build, change dist/config.js or rebuild.
// Do not include private credentials here.
window.PROXY = {
  edition: '3.0',
  date: 'January 2027',
  location: 'GEC Thrissur',
  tagline: 'National Level CSE Tech Fest',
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
  // email enquiries. Add fee, deadline, team size etc. as rows in details.
  // Available art styles: fold, orbit, wave, knot, grid, pulse.
  events: [
    {
      title: '18-Hour Hackathon',
      category: 'Competitions',
      art: 'fold',
      description:
        'Take a problem from the first sketch to a working prototype in 18 hours. Choose a domain, form a team and build through a series of timed milestones and surprise challenges.',
      details: [
        ['Duration', '18 hours'],
        ['Domains', 'Agritech, fintech, smart systems, Web3 and cybersecurity'],
      ],
      registrationUrl: '',
    },
    {
      title: 'Build and Battle',
      category: 'Competitions',
      art: 'grid',
      description:
        'Design and train a bot, then send it into head-to-head matches. Each round puts your team’s decisions about strategy, logic and machine learning to the test.',
      details: [
        ['Format', 'Team bot battles'],
        ['Focus', 'AI, machine learning and game strategy'],
      ],
      registrationUrl: '',
    },
    {
      title: 'Code Games',
      category: 'Competitions',
      art: 'wave',
      description:
        'Race through coding puzzles, logic challenges and interactive rounds. Divide the problems among teammates and decide where to spend your time to score the most points.',
      details: [
        ['Format', 'Team competition'],
        ['Focus', 'Coding and problem solving'],
      ],
      registrationUrl: '',
    },
  ],

  gallery: [
    { src: '/gallery/team.webp', caption: 'A team huddle between rounds' },
    { src: '/gallery/winners.webp', caption: 'Celebrating the winners' },
    { src: '/gallery/campus.webp', caption: 'After dark at PROXY ’22' },
    { src: '/gallery/alumni.webp', caption: 'The crew at Gloria Gopi Kumar Alumni Hall' },
    { src: '/gallery/stage.webp', caption: 'On stage at GEC Thrissur' },
    { src: '/gallery/crew.webp', caption: 'Behind PROXY ’22' },
    { src: '/gallery/hall.webp', caption: 'One last group photo' },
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
