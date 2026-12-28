# 06. Architecture

Pages are built in advance and served as fast static files. Only the quote form runs code on a server. Nothing is stored in a database.

```mermaid
flowchart LR
  V[Visitor] --> P[Website on Vercel]
  P -->|quote form| S[Server check]
  S -->|valid| R[Resend]
  R --> C[Client inbox]
  S -->|spam or invalid| X[Not sent]
```

## Folders
| Path | Holds |
|---|---|
| `src/app` | Pages, sitemap, robots, link preview image |
| `src/components` | One file per section |
| `src/three` | The 3D vans, road and map |
| `src/content/site.ts` | All wording and company facts, in one place |
| `src/lib` | Form rules and email sending |
| `public` | Logo, 3D data, still pictures and film |
| `tests` | Browser tests |

A company fact is written once, in `site.ts`. The page, footer and Google data all read it from there. A fact marked as pending stops the live build, so it cannot be published by mistake.

## 3D
- One 3D canvas sits behind the page. Scrolling moves the camera.
- The words are normal page text, so Google and screen readers can read them.
- Words and a still picture appear first. The 3D loads after them (about 3 MB, saved by the browser for the next visit).
- The small and large vans are reshaped from the extra large one in the browser, which keeps the download small.
- Phones get a lighter version. If a device cannot run 3D, the still pictures stay.
- The 3D stops when it is off screen, to save battery.

## Form data
| Field | Required | Limit |
|---|---|---|
| name | Yes | 100 characters |
| phone | Yes | 30 |
| email | Yes | 254, valid email |
| from, to (postcodes) | Yes | 10, UK format |
| details | Yes | 2,000 |
| company | No | 120 |
| service | No | From the list |

**Flow:** check in the browser, check again on the server, block spam, send by Resend, then show the result. Success is shown only after Resend accepts the email.

**Spam protection:** hidden trap field, minimum fill time, and a limit on tries per visitor. Add a Cloudflare Turnstile check only if spam still gets through.

**Privacy:** never write enquiry contents to logs. The privacy page names Vercel, Resend and the client's email provider.

## Settings, stored in Vercel only
| Name | Development and staging | Live |
|---|---|---|
| `RESEND_API_KEY` | Test key | Live key |
| `ENQUIRY_TO` | Our inbox | Client's inbox |
| `ENQUIRY_FROM` | Our test sender | Address on the client's domain |

## Domain
- GoDaddy keeps the domain. We change only the website records and add Resend's sending records on a subdomain.
- One main address; the `www` version and `http` forward to it.
- Save a copy of the old records before any change.
- Development and staging links are hidden from Google.
