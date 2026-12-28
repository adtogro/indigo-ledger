# Indigo Ledger

UI DESIGN: PREMIUM ADMIN STYLE
A polished enterprise SaaS dashboard with a deep navy and indigo theme and subtle gold accents. It must not look like a default template.

COLORS (define as CSS variables / Tailwind tokens)
Light mode
- Background #F6F7FB, cards #FFFFFF, border #E6E8F0
- Text #0F172A, muted text #64748B
- Primary #4F46E5, hover #4338CA
- Premium accent #C9A227 (use sparingly)
Dark mode
- Background #0B1020, cards #131A2E, border #232B45
- Text #E8EAF2, muted text #94A3B8
- Primary #818CF8 with dark text, premium accent #E0BC4A
Sidebar (both modes)
- Gradient #0F172A to #1E1B4B, text #CBD5E1
- Active item: indigo tint with a gold left bar

STATUS COLORS
Present #10B981, Late #F59E0B, Absent #EF4444, On fallback #8B5CF6, Pending #0EA5E9.
Show as soft tinted badges with a dot and a text label.

STYLE
- Font: Plus Jakarta Sans, tabular numbers for stats
- Cards: 16px radius, thin border, soft layered shadow
- KPI cards: icon in a tinted square, large number, trend indicator, sparkline
- Sticky top bar with search, notifications, theme toggle and profile menu
- Collapsible sidebar, becoming a drawer on mobile
- Tables: sticky header, row hover, avatars, filters, pagination
- Charts in indigo, violet and gold with custom tooltips
- Subtle 150-200ms transitions, skeleton loaders, toasts
- Accessible contrast and visible focus states

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d345de0a-5838-4b41-bbd5-02cbfed7020d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
