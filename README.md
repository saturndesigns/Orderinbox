# Order Inbox landing page

Next.js (App Router, TypeScript) build of the "A2 · Statues with UI in front" design. English only.

## Run it

```
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where things are

- `app/page.tsx` lists the sections in order. Reorder or remove one there.
- `components/` has one file per section: Hero, Problem, BeforeAfter, HowItWorks, Outcomes, Audience, Numbers, Erp, Questions, Closing.
- `components/LiveFeed.tsx` is the order card in the hero. It plays a loop of sample orders arriving, being read, checked, approved and sent; the sample orders and the timings are at the top of the file.
- `components/SiteNav.tsx` is the menu and `components/StickyCta.tsx` is the phone-only "Book a demo" button pinned to the foot of the screen. Both follow the way the Hellocard site does it.
- `app/globals.css` holds the shared classes and all the motion (tabs, the before/after sweep, the flying channel icons). Motion is switched off for visitors who ask for reduced motion.
- `app/layout.tsx` loads the fonts and sets the page title and description.
- `public/img/` holds the statue cut-outs and the paintings.

## Fonts

Noto Serif Display for headlines, Inter for body text and the product screens, JetBrains Mono for small labels. They are bundled through `@fontsource`, so nothing is fetched from Google at run time.

## Before this goes live

- Text in [SQUARE BRACKETS] is a placeholder: only the other ERPs line in the questions is left.
- Viber and WhatsApp are shown as plain coloured chips. Put the official logo files in `public/brand/` as `viber.svg` and `whatsapp.svg` (`.png` or `.webp` also work) and rebuild: every Viber and WhatsApp mark on the page switches to them (`components/ChannelMark.tsx`).
- The SoftOne and Pylon tiles show the names in plain type. Put the official logo files in `public/brand/` as `softone.svg` and `pylon.svg` (`.png` or `.webp` also work) and rebuild (`components/BrandLogo.tsx`).
- The page says Pylon is supported. Remove it if that is not true yet.
- Customer names, order numbers and product codes in the screens are made-up samples.
- Navigation links scroll to their sections and "Book a demo" scrolls to the closing section. "Log in", the closing "Book a demo", About, Contact, Privacy and Terms still need real destinations.
- The section markup was converted from the design, so layout is written as inline styles. It is faithful to the design but verbose.
