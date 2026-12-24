# PROXY CSE

The site uses React, TypeScript, Vite and Three.js. Use Node 22.12+ and run `npm ci` followed by `npm run dev`. Build with `npm run build` and check the result with `npm run preview`. Publish the contents of `dist/` at the domain root.

## Editing the festival

Edit **public/config.js** for the festival edition, month, venue, copy, statistics, programme, photos, sponsors and contact links. The browser reads it at page load. For an existing deployment, replace the published `config.js` and refresh. Keep the source file in sync for the next build. Configure the host to revalidate `config.js` so visitors receive edits.

- Add or duplicate event objects. Categories and filters come from the entries. Each title should be unique. Keep each description to one short sentence.
- Paste a registration form URL into each `registrationUrl` to enable direct registration. An empty URL offers an email enquiry. The site does not collect registrations or send messages.
- Add events to `preEvents` in the same format to replace the coming-soon panel.
- Place local pictures in `public/gallery/` and transparent logos in `public/partners/`. Use paths starting with `/gallery/` and `/partners/`. Use captions that describe the photographs. Gallery entries can include a smaller `preview` for phones and a square `thumbnail` for the filmstrip. The photo viewer uses the original `src`.
- Confirm the date, registration links, programme and contacts before publication. The supplied designs disagree on days in January 2027. The team contacts come from the events brochure. The sponsor list is historical.

## Visuals and motion

The opening uses the PROXY emblem, deep petrol teal, burnt orange and warm white from the Figma references. The hero’s Threshold doorway uses GLSL in `src/scene/portal.ts` and falls back to `public/worlds/threshold.webp`. Click the portal or Scroll to explore for a guided passage. Scrolling manually controls both the camera and the explorer’s walking cycle.

`src/scene/crossing.ts` follows the skinned explorer through Threshold, down the twisting corridor, and onto the About pedestal in one shot. Model attribution is in [credits](public/credits.txt). The projected hypercube in About rotates on click or drag. Visitors who prefer reduced motion or lack WebGL can skip the passage and use the still captures. The gallery supports swiping, keyboard navigation and enlarged photos.

The exhibition scene in `src/scene/passage.ts` follows the character across the event exhibits and into the doorway at Pre-events. Desktop scrolling moves sideways through the events. Select a title, swipe, or use the arrow controls for direct access. Phones, short windows and reduced motion use direct controls without pinning the page.

The Contact form opens an email draft addressed to `contact.email`. Visitors send the message in their own email app.
