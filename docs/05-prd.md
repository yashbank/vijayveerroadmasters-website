# 05. Product requirements (PRD)

Each item is done only when its check passes on phone and desktop.

## Main page, top to bottom
| # | Section | What it does | Check |
|---|---|---|---|
| 1 | Header | Logo, menu, quote button | Menu opens, closes and works by keyboard |
| 2 | Hero | Says what the firm does and where | Call and quote buttons visible without scrolling on a phone |
| 3 | Services | Only services the client confirmed | Each one leads to the quote form |
| 4 | Fleet | Vehicle types and sizes | No vehicle or number the client has not confirmed |
| 5 | About | Who they are; licence and insurance if confirmed | Every claim matches a client answer |
| 6 | Coverage | Areas served | Matches the client's answer |
| 7 | Quote form | Sends an enquiry | See below |
| 8 | Contact | Phone, email, hours | Links open the phone and email apps |
| 9 | Footer | Registered name, number, office, place of registration, privacy link | Matches Companies House exactly |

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
| Motion | Turned off when the visitor's device asks for less |
| Search | Every item in [08 SEO](08-seo.md) marked "launch" |

## Later, if wanted
Separate service pages, customer reviews, WhatsApp button, automatic reply to customers.
