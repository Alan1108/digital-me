# links.aibm.dev

Bilingual (ES/EN) link page. Next.js, static, hosted on Vercel.

## Editing links

Edit `lib/links.json` and push. Links appear in file order, grouped by `section`
(`projects`, `social` or `contact`).

- `social` links form the side rail; `contact` links are the buttons under the bio.
- `style` gives a link a special spot: `featured`, `card`, `wave` or `banner`. Projects without it show as rows.
- `icon` names are listed in `app/icons.tsx`.
- `logo` replaces the icon; `shot` is the screenshot used by the featured card and the footer strip.
  Files live in `public/logos` and `public/projects`.

## Local

    npm install
    npm run dev
    npm test      # checks lib/links.json
