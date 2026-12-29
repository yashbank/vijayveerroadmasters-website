# 03. Tools

One tool per job. Exact versions are pinned when the project is set up.

| Job | Tool | Why |
|---|---|---|
| Website | Next.js, TypeScript | Fast pages that Google can read easily |
| Styling | Tailwind CSS | Colours and spacing kept in one place |
| 3D | Three.js | Vans, road and map drawn live in the browser |
| 3D models, pictures, film | Blender | Free; our own models, no maker badge |
| Motion | Motion | Menus, text and buttons |
| Icons | A few drawn by hand | One line weight, no emoji, no extra package |
| Hosting | Vercel | Gives every branch its own link |
| Form email | Resend | Free plan is enough for this site |
| Form validation | Our own small rules file | Same rules in the browser and on the server, nothing extra to download |
| Browser tests | Playwright | Checks phone and desktop |
| Accessibility tests | axe | Runs inside the browser tests |
| Speed | Lighthouse | Run on staging before launch |
| Automatic checks | GitHub Actions | Run on every pull request |
| Domain | GoDaddy | Client's account; we only add records |
| Search | Google Search Console, Business Profile | See [08 SEO](08-seo.md) |

**Not needed:** database, file storage, CMS, login system, paid design kits.

**Helpers while building:** 21st.dev for a few ready-made parts (its key stays on Yash's computer, never here). Graphify is optional, as this project is small.

**Borrowed components:** a few pieces from 21st.dev or React Bits at most. Check each licence, and restyle to match the style guide.
