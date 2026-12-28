# 03. Tools

One tool per job. Exact versions are pinned when the project is set up.

| Job | Tool | Why |
|---|---|---|
| Website | Next.js, TypeScript | Fast pages that Google can read easily |
| Styling | Tailwind CSS | Colours and spacing kept in one place |
| Motion | Motion | Small, subtle effects only |
| Icons | Lucide | One consistent set, no emoji |
| Hosting | Vercel | Gives every branch its own link |
| Form email | Resend | Free plan is enough for this site |
| Form validation | Zod | Same rules in the browser and on the server |
| Browser tests | Playwright | Checks phone and desktop |
| Accessibility tests | axe | Runs inside the browser tests |
| Speed | Lighthouse | Run on staging before launch |
| Automatic checks | GitHub Actions | Run on every pull request |
| Domain | GoDaddy | Client's account; we only add records |
| Search | Google Search Console, Business Profile | See [08 SEO](08-seo.md) |

**Not needed:** database, file storage, CMS, login system, paid design kits.

**Borrowed components:** a few pieces from 21st.dev or React Bits at most. Check each licence, and restyle to match the style guide.
