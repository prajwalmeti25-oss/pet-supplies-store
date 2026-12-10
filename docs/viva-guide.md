# Paw & Pantry — viva guide

## Project and architecture

Paw & Pantry is a React pet-supplies storefront. React renders the pages,
React Router maps URLs to pages, and shared contexts hold authentication and
cart state. Service modules keep Supabase requests separate from page markup.
Supabase Auth handles accounts, PostgreSQL stores catalogue and user records,
RLS restricts private rows, and database functions handle operations that must
be atomic.

### Main files and data flow

- `src/main.jsx` mounts React, the router, and the auth/cart providers.
- `src/App.jsx` defines routes. `RequireAuth.jsx` protects checkout, orders,
  and wishlist routes.
- `src/components/Navbar.jsx` reads auth/cart context and links to pages.
  `ProductCard.jsx` and `CategoryCard.jsx` are reusable display components.
- `src/context/AuthContext.jsx` initializes the Supabase session and listens
  for sign-in/sign-out changes. `CartContext.jsx` loads a signed-in user's
  cart and exposes cart actions to pages.
- `src/lib/supabase.js` creates the browser client from the two Vite
  environment variables. `src/services/` contains auth, product, cart, order,
  wishlist, and contact queries.
- `src/pages/` contains the user-facing pages. A page collects input, calls a
  service, and shows loading, error, success, or empty states.
- `src/data/` contains the fixed category names and clearly labelled preview
  products used only when Supabase is not configured.
- `database/schema.sql` defines relationships, RLS, seed catalogue data, and
  the transactional order function.
- `src/utils/filterProducts.js` contains the searchable/filterable/sortable
  catalogue logic. `tests/filterProducts.test.js` tests its key cases.

Catalogue flow: page → `productService.js` → Supabase `products` query →
public-read RLS policy → mapped product objects → product cards.

Checkout flow: form → `orderService.js` → `place_order` RPC → validate current
cart and product rows, serialize the user's cart operations, lock rows,
recalculate prices, save the order and item snapshots, decrement stock, clear
cart → return order ID. All database steps run in one transaction. The browser
does not send an authoritative total.

### Database relationships

`categories` has many `products`. Each `cart_items` or `wishlist_items` row
connects one authenticated user with one product. A user has many `orders`;
each order has many `order_items`. Order items preserve the purchased product
name and unit price as a historical snapshot. A profile's ID references its
Supabase Auth user. Contact messages may be anonymous or associated with a
signed-in user.

## 30 likely viva questions

1. **What problem does the project address?**  
   It demonstrates browsing pet supplies and the main flows of a small online
   store, including user accounts and order history.

2. **Why did you choose React?**  
   React lets the interface be divided into reusable components and updates
   the UI when state changes.

3. **What does Vite do?**  
   It runs the development server and bundles the app for production.

4. **Why use React Router?**  
   It maps URLs to pages without requiring a full document reload for every
   navigation.

5. **What is a React component?**  
   A function that returns UI. Examples are `Navbar`, `ProductCard`, and
   `Products`.

6. **How does `ProductCard` receive product information?**  
   Its parent passes a product object and category label through props.

7. **What is `useState` used for here?**  
   It stores changing UI values such as search text, form data, and request
   status.

8. **Why does the catalogue use `useEffect`?**  
   It loads products after the page is mounted and updates loading/error/data
   state when the request finishes.

9. **Why use Context for auth and cart?**  
   Navbar and multiple pages need those values, so Context avoids passing them
   through every intermediate component.

10. **What does Supabase provide?**  
    Authentication, a PostgreSQL database, and an API for the browser to query
    permitted data.

11. **How are Auth users related to profiles?**  
    A database trigger creates a profile whose ID references the Auth user's
    ID.

12. **What is Row Level Security?**  
    RLS applies database policies to each row, so a client can only access
    records allowed by the policy even if it changes its JavaScript request.

13. **Why is the Supabase anon key in frontend configuration?**  
    It is a public client key; it does not grant administrator access.
    RLS is essential. The service-role key must never be exposed.

14. **Why is checkout a database function?**  
    Order creation, stock updates, and cart deletion need to succeed or fail
    together.

15. **Why not trust the displayed cart total?**  
    A user can modify browser state. The database reads current product prices
    and computes the order total itself.

16. **How does checkout avoid selling the same stock twice?**  
    The function locks cart and product rows while validating and decrementing
    stock, so overlapping checkouts serialize on those rows.

17. **Why keep `order_items` snapshots?**  
    Product names or prices may change later; the order should still show what
    was purchased.

18. **How is the cart linked to a user?**  
    Each cart row includes `user_id` and `product_id`, with a composite primary
    key and an RLS owner policy.

19. **Can one user read another user's orders?**  
    The orders policy checks `user_id = auth.uid()`, and the order-item policy
    checks ownership through the parent order.

20. **How do search and filters work?**  
    `filterProducts` checks the lowercased name and description, applies the
    selected category, then sorts a filtered array by price.

21. **Why are category and sort choices in the URL?**  
    A category link can open a pre-filtered catalogue, and the selection is
    preserved in a bookmark or refresh.

22. **Why validate on both client and database?**  
    Browser validation improves usability, but database constraints and RPC
    checks remain authoritative because clients can be modified.

23. **How are loading and request errors shown?**  
    Pages keep request state and display loading, error, success, and empty
    messages instead of presenting a failed request as successful.

24. **What happens without Supabase environment variables?**  
    Public catalogue pages clearly show sample preview data. Auth, wishlist,
    contact submission, and actual orders are disabled.

25. **Does checkout process payment?**  
    No. It records an order and does not charge a payment method.

26. **Can users read contact messages from the browser?**  
    No. The client can insert a validated message but has no read policy.

27. **What is the profile trigger for?**  
    It creates a profile row after a new Auth user is inserted, using the
    user's ID and signup name metadata.

28. **Why is `RequireAuth` useful?**  
    It redirects a signed-out user to sign-in before rendering private routes.
    RLS is still needed because a client route guard is not a security
    boundary.

29. **Why is `vercel.json` included?**  
    It routes client-side URLs back to the app entry point, so refreshing a
    nested route does not return a hosting 404.

30. **What testing has been done?**  
    The product-filtering function has Node tests. Live Auth/database flows
    still need a configured Supabase project, and the production build must
    run in an environment whose Windows policy allows Rollup's native module.

## 10 challenging follow-up questions

1. **What if a user edits the total in browser developer tools?**  
   The order RPC accepts delivery fields only. It reads product prices and
   quantities from database rows and calculates the total itself.

2. **What if two users buy the last item at the same time?**  
   The order function serializes each user's cart workflow and locks product
   rows. One transaction can decrement the stock; the next sees the updated
   stock and raises an error if insufficient.

3. **What if stock changes after an item is added to a cart?**  
   The cart may become stale, but checkout validates stock again. The order
   does not succeed unless all quantities are still available.

4. **Could a user call `place_order` with another user's cart ID?**  
   The function accepts no user ID. It uses `auth.uid()` from the verified
   session and reads only that user's cart.

5. **Can a user change their own order status through the frontend?**  
   No. The browser has select permission only; order creation is done by the
   function, and status changes need a trusted administrative process.

6. **Why not rely on `RequireAuth` for privacy?**  
   A person can bypass frontend code and call the API directly. RLS enforces
   privacy inside PostgreSQL.

7. **How does the SQL reduce injection risk?**  
   The RPC uses typed parameters and static SQL rather than concatenating
   client-provided strings into dynamic SQL.

8. **What happens if stock update fails after order insertion?**  
   The database function runs in a transaction; an exception rolls back the
   order, item rows, stock changes, and cart deletion together.

9. **What is the duplicate-submit protection?**  
   The UI disables the submit button while the request is pending. The
   transaction and cart-row locks prevent two successful orders from consuming
   the same cart. A client timeout can still leave uncertainty, so the user
   should check order history before retrying.

10. **What security work is still needed before public production use?**  
    Test every RLS policy with separate accounts, add contact-form rate
    limiting and spam controls, use an approved payment provider if charging
    customers, and review database backups and operational access.

## Presentation script

“Paw & Pantry is a pet supplies storefront built with React, Vite, and
Supabase. Users can browse and filter a catalogue, create an account, keep a
private wishlist and cart, and place an order. PostgreSQL Row Level Security
protects user-specific data. Checkout is handled by a database function that
checks stock and calculates prices from database records in one transaction.
This project does not process payments. I will demonstrate the catalogue,
account flow, wishlist, checkout, and order history.”

## Live demonstration sequence

1. Open Home and explain the shared navbar, category navigation, and featured
   catalogue.
2. Search for a product, filter by pet type, and sort by price.
3. Open a product and point out its stock level and low-stock label.
4. Sign in, save a product to the wishlist, and show that it appears on the
   wishlist page.
5. Add a product to the cart and change its quantity; explain that the signed
   in cart is stored in Supabase.
6. Submit delivery details and place a test order; explicitly state that no
   payment is collected.
7. Open My Orders and explain the item price snapshots and order status.
8. Submit a contact message and show the success result without exposing
   another user's data.

## Common mistakes to avoid

- Do not describe sample preview data as live database data.
- Do not call an order “paid”; there is no payment integration.
- Do not expose a service-role key or commit `.env`.
- Do not claim a frontend route guard replaces RLS.
- Do not trust a browser-supplied price, total, owner ID, or order status.
- Do not test private-record isolation using only one account; use two
  separate test accounts.
- Do not claim the SQL policies or deployed app were tested until they have
  actually been run in the configured Supabase/Vercel projects.
