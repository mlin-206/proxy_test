# PROXY CSE

The site uses React, TypeScript, Vite and Three.js. Use Node 22.12+ and run `npm ci` followed by `npm run dev`. Build with `npm run build` and check the result with `npm run preview`. Publish the contents of `dist/` at the domain root.

## Editing the festival

Edit **public/config.js** for the festival edition, tagline, month, venue, copy, statistics, programme, photos, sponsors and contact links. The browser reads it at page load. For an existing deployment, replace the published `config.js` and refresh. Keep the source file in sync for the next build. Configure the host to revalidate `config.js` so visitors receive edits.

- Add or duplicate event objects. Categories and filters come from the entries. Each title should be unique. Add date, fee, prize and team size to the event’s `details` as pairs of strings.
- Paste a registration form URL into each `registrationUrl` to enable direct registration. An empty URL offers an email enquiry. The site does not collect registrations or send messages.
- Add events to `preEvents` in the same format to replace the coming-soon panel.
- Place local pictures in `public/gallery/` and transparent logos in `public/partners/`. Use paths starting with `/gallery/` and `/partners/`. Use captions that describe the photographs.
- Confirm the date, registration links, programme and contacts before publication. The supplied designs disagree on days in January 2027. The team contacts come from the events brochure. The sponsor list is historical.

## Visuals and motion

The supplied PROXY 3.O Figma archive informed the palette, emblem, programme and archive photography. The custom lettering, Three.js geometry, shader, SVG event illustrations and rotating 4D projection are local. The valley is a generated background plate. The three portal WebPs are renders of the sculpture for reduced motion and WebGL fallback.
