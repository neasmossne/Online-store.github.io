# Maison storefront

Responsive Vue 3 storefront and admin dashboard, built with Vite, Vue Router, Pinia, and Tailwind CSS.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Supabase product catalog

Copy `.env.example` to `.env`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for the frontend. Then run `supabase/products.sql` in the Supabase SQL Editor. It creates the catalog table if needed, enables RLS, permits public reads, and permits writes only for authenticated users whose `app_metadata.role` is `admin`. The catalog expects `id`, `name`, `category`, `price`, `compare_at`, `color`, `sizes` (text array), `stock`, `badge`, `image`, and `description`; if the table already exists, make sure it has these columns and contains product rows.

Create the admin account under Supabase **Authentication → Users**. Set `SUPABASE_SERVICE_ROLE_KEY` in `.env` using the secret service-role key from Supabase; do not prefix it with `VITE_` or expose it in frontend code. `.env` is ignored by Git. From this project directory, assign the admin role with:

```sh
npm run set-admin-role -- admin@example.com
```

The script uses the service-role secret only in Node.js and updates trusted `app_metadata`. Sign out and back in after assigning the role so the user's JWT includes the admin claim. The customer storefront and admin product CRUD use Supabase. Cart, wishlist, orders, and customer demo accounts remain local to the browser.

## Demo behavior

Cart, wishlist, orders, and customer demo accounts are stored in the browser's local storage. Product catalog changes made in Admin are saved to Supabase. Checkout records a local demo order and does not charge a payment method.

Product images are loaded from Unsplash.
