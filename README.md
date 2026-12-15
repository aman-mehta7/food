# Bite

Food delivery website foundation built with Next.js, Tailwind CSS, and React Three Fiber.

## Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- `@react-three/fiber` / `@react-three/drei` / `three`
- GSAP + Motion (available for animation work)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project layout

```
app/                 # routes (home, menu, cart)
components/
  layout/            # Header, Footer
  food/              # FoodCard, FoodCanvas stub
  cart/              # CartView, CartLine
lib/
  types.ts           # FoodItem, CartItem, Category
  data/menu.ts       # mock menu
  cart/store.tsx     # client cart context
```

## Notes

- Data is mock/local only — no auth, database, or payments yet.
- `FoodCanvas` is a client-only R3F stub ready for future 3D food scenes.

## GitHub Pages

Every push to `main` builds a static export and deploys it to GitHub Pages through
the [deployment workflow](.github/workflows/deploy-pages.yml).

The live project page is:

https://aman-mehta7.github.io/food/

GitHub Pages only serves static files. Its build omits the `app/api` route
handlers, so login/register/auth flows require a server deployment with
`BACKEND_API_URL` configured.
