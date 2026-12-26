# Maison storefront

Responsive Vue 3 storefront and admin dashboard, built with Vite, Vue Router, Pinia, and Tailwind CSS.

## Run locally

```sh
npm install
npm run dev
```

The project is organized as a three-part workspace:

- `frontend/` - Vue 3 storefront and admin interface
- `backend/` - Node.js administration utilities
- `database/` - Supabase SQL schema and seed scripts

The development server listens on port `3000` and is accessible from other
devices on the same Wi-Fi network. Find the computer's Wi-Fi IPv4 address
with `ipconfig`, then open `http://<computer-ip>:3000/Online-store.github.io/`
on the phone. `localhost:3000` only works on the computer itself.

Create a production build with `npm run build`.
To expose the server to the local network, run `npm run dev:host`.

## Supabase product catalog

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Copy `backend/.env.example` to `backend/.env` and set backend secrets there. Then run `database/migrations/001_products.sql` in the Supabase SQL Editor. It creates the catalog table if needed, adds missing catalog columns, seeds the eight demo products without overwriting existing product IDs, enables RLS, permits public reads, and permits writes only for authenticated users whose `app_metadata.role` is `admin`. The catalog columns are `id`, `name`, `category`, `price`, `compare_at`, `color`, `sizes` (text array), `stock`, `badge`, `image`, and `description`.

Create the admin account under Supabase **Authentication → Users**. Set `SUPABASE_SERVICE_ROLE_KEY` in `.env` using the secret service-role key from Supabase; do not prefix it with `VITE_` or expose it in frontend code. `.env` is ignored by Git. From this project directory, assign the admin role with:

```sh
npm run set-admin-role -- admin@example.com
```

The script uses the service-role secret only in Node.js and updates trusted `app_metadata`. Sign out and back in after assigning the role so the user's JWT includes the admin claim. The customer storefront and admin product CRUD use Supabase. Cart, wishlist, orders, and customer demo accounts remain local to the browser.

## Customer account verification

Customer sign-in and registration use Supabase Auth. Registration requires a Gmail address and a password of at least 8 characters. Email confirmation is disabled, so a new account can sign in immediately.

In Supabase open **Authentication → Providers → Email** and disable **Confirm email**. Do not enable email-confirmation templates for the customer signup flow.

## Demo behavior

Cart, wishlist, and orders are stored in the browser's local storage. Product catalog changes made in Admin are saved to Supabase. Checkout records a local demo order and does not charge a payment method.

Product images are loaded from Unsplash.
