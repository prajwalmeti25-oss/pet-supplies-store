# Paw & Pantry

A React pet-supplies storefront built as a college project. The app uses Vite
and React Router for the client and Supabase Auth/PostgreSQL for real accounts,
catalogue data, wishlists, carts, orders, and contact messages.

## Current functionality

- Browse products by pet category, search, and sort by price.
- Open product details, view stock, and see a low-stock label.
- Register, sign in, sign out, and save a wishlist.
- Keep an authenticated cart in Supabase and change or remove quantities.
- Place an order with delivery details. The database recalculates its total,
  checks stock, creates item snapshots, decreases stock, and clears the cart
  in one transaction.
- View private order history and current order status.
- Submit contact messages to Supabase.

There is no payment integration. Placing an order records the order only; it
does not charge a customer. If Supabase is not configured, public catalogue
pages use clearly labelled sample data and the cart is temporary in-memory
preview state. Authentication, wishlist, order creation, and contact submission
are disabled in that mode.

## Project layout

```text
database/schema.sql          Tables, seed catalogue, RLS, and database functions
src/components/              Shared navigation, cards, and route protection
src/context/                 Authentication and cart state shared by pages
src/data/                    Category list and preview catalogue data
src/lib/supabase.js           Supabase client configuration
src/pages/                   Route-level pages
src/services/                Auth, catalogue, cart, order, wishlist, and contact queries
src/styles/global.css        Shared layout and responsive styles
src/utils/                   Product filtering and display formatting
tests/                       Node.js tests for catalogue filtering
```

## Run locally

Requirements: Node.js 20 or newer and npm.

```sh
npm install
npm run dev
```

The local website opens at the URL printed by Vite. Run the focused tests with
`npm test` and create a production build with `npm run build`.

## Configure Supabase

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`database/schema.sql`](./database/schema.sql).
   It creates the tables and indexes, enables Row Level Security, defines the
   policies and secure cart/order functions, and inserts sample categories and
   products. Re-running it does not overwrite existing seed products.
3. Copy `.env.example` to `.env`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the project URL
   and the public anon/publishable key from Supabase. Restart Vite after editing
   environment variables.
5. In Supabase Authentication settings Good, configure the site URL and allowed
   redirect URLs for local development and the deployed site. Email
   confirmation may be enabled; in that case, users confirm their email before
   signing in.

Only the public anon/publishable key belongs in this browser app. Database
permissions are enforced by RLS. **Never put a Supabase service-role key in
`.env`, frontend code, GitHub, or Vercel's `VITE_` variables.**

### Database relationships and security

- `categories` contains the public category list; `products` belongs to one
  category.
- `profiles` is created from the Supabase Auth signup trigger and is readable
  and editable only by its owner.
- `cart_items` and `wishlist_items` are keyed by both user and product; RLS
  restricts each account to its own rows.
- `orders` belongs to a user. `order_items` stores the product name and price
  at purchase time so history remains meaningful if a product changes.
- `contact_messages` accepts validated submissions but has no client read
  policy.
- `place_order` is an authenticated database function. It uses current database
  prices, validates delivery data and stock, serializes changes to one user's
  cart, locks cart/product rows, writes the order and item snapshots, decreases
  stock, and empties the cart transactionally. The browser cannot provide the
  authoritative price or total.
- Users can read their own orders but cannot create or change order status
  through the browser. Store status changes must be performed by an authorized
  administrator through a trusted administrative process.

The contact form has input constraints and RLS, but this student project does
not include server-side rate limiting or spam protection. Add those before
accepting public production traffic.

## Tests and known environment limitation

`npm test` runs the focused catalogue filter tests with Node's built-in test
runner. There is no live Supabase project or browser automation configured in
the repository, so database policies and workflows must also be tested in a
configured Supabase project before deployment.

In the development environment used to create this project, Windows
Application Control blocked Rollup's native Windows module during
`npm run build`. Do not disable or bypass that policy. Ask the device
administrator to review the block or run the build in an approved environment.

## GitHub teamwork

Use `main` for reviewed, working code and create short-lived branches such as
`feature/catalogue`, `feature/auth`, `feature/orders`, and `feature/contact`.
Open pull requests into `main`; the included GitHub Actions workflow runs
`npm test` and `npm run build` on Ubuntu for pushes and pull requests.

Suggested four-person ownership:

1. Home, shared navigation/footer, About, and general visual styling.
2. Products, categories, product details, catalogue queries, and wishlist UI.
3. Cart, checkout, order history, and order-related SQL/service changes.
4. Authentication, contact form, Supabase setup/security review, and
   integration coordination.

To reduce merge conflicts, agree on component/service interfaces first and
avoid assigning the same page or SQL section to multiple people. Keep schema
changes in `database/schema.sql` and review them together before applying them
to a shared Supabase project. Use small commits with imperative messages, for
example `Add product category filters`.

The workspace may need Git initialized before the first push:

```sh
git init
git add .
git commit -m "Create pet store application scaffold"
git branch -M main
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

## Deploy to Vercel

1. Push the project to GitHub.
2. Import the repository in Vercel. Use the Vite preset, build command
   `npm run build`, and output directory `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel's project
   environment variables for Preview and Production. Use only the public key.
4. Deploy, then add the production URL to Supabase Auth's site and redirect
   URL settings.
5. Test direct page refreshes, sign-up/sign-in, product search, wishlist,
   cart quantity/stock validation, order placement/history, and contact
   submission on the deployed site.

The included `vercel.json` sends client-side routes back to the Vite entry
point so refreshing a route such as `/products/everyday-chicken-kibble` works.
