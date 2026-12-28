# 05. Product requirements (PRD)

Each item is done only when its check passes on phone and desktop.

## Main page, top to bottom
| # | Section | What it does | Check |
|---|---|---|---|
| 1 | Header | Logo, menu, quote button | Menu opens, closes and works by keyboard |
| 2 | Hero | "From anywhere to anywhere in the UK", two postcode boxes; the Sprinter XLWB moves as people scroll | Quote button visible without scrolling on a phone |
| 3 | Services | Haulage, freight, courier, logistics; each has its own 3D scene | Each one leads to the quote form with the service chosen |
| 4 | Vans | Small, large, extra large and Luton; turn each one by hand | Works by mouse, touch and keyboard; only confirmed sizes are shown |
| 5 | Film | Short silent clip of the vans | Has a still picture; does not play if motion is turned off |
| 6 | Map | 3D UK map with blinking postcode areas; two postcodes draw a route | Every UK postcode area is found; wrong text does no harm |
| 7 | About | Who they are, hours, vans, area | Every claim matches a client answer |
| 8 | Quote form | Sends an enquiry | See below |
| 9 | Contact | Phone, email, hours | Links open the phone and email apps |
| 10 | Footer | Registered name, number, office, place of registration, privacy link | Matches Companies House exactly |

**Also:** a call button that stays on screen on phones without covering the form, a privacy page, and a 404 page with a way home.

## Quote form
**Required:** name, phone, email, collection postcode, delivery postcode, what needs moving.
**Optional:** company, service.

| Check | Expected |
|---|---|
| Valid enquiry | Email arrives with every field; visitor sees a success message |
| Reply to that email | Goes to the customer |
| Missing or wrong field | Clear message beside the field; nothing sent |
| Email service fails | Error message with the phone number; typed text is kept |
| Button pressed twice | One email only |
| Spam robot | Nothing reaches the client |

## Quality
| Area | Target |
|---|---|
| Speed, phone | Lighthouse performance 90 or more; largest item loads within 2.5 seconds |
| Accessibility | WCAG 2.2 AA; no axe errors; works by keyboard |
| Screens | No sideways scrolling from 320 px to 1920 px wide |
| Browsers | Current Chrome, Safari, Edge and Firefox |
| Motion | Almost still when the visitor's device asks for less |
| 3D | Smooth on a mid-range phone; loads after the words are readable |
| Without 3D | Still pictures; every word and the form still work |
| Search | Every item in [08 SEO](08-seo.md) marked "launch" |

## Later, if wanted
Separate service pages, customer reviews, WhatsApp button, automatic reply to customers.
