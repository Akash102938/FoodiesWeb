# FoodiesWeb

FoodiesWeb is a full-stack food-ordering application. Customers can browse a restaurant menu, create an account, manage a cart, and place cash-on-delivery or online orders. A separate admin interface is provided for menu and order management.

## Live demo

- Customer website: <https://foodiesweb-frontend.onrender.com>
- Admin interface: <https://foodiesweb-admin.onrender.com>

### Demo customer account

- **Email:** `bhavan@gmail.com`
- **Password:** `bhavna@123`

This is a public demo login. Do not reuse this password for a personal or production account. User accounts are stored in MongoDB; this repository does not automatically seed the demo account, so these credentials work only when that account has been created in the database used by the live demo.

## What the project does

### Customer website (`Frontwork/`)

- Browse menu items grouped into breakfast, lunch, dinner, Mexican, Italian, desserts, and drinks.
- Register and sign in; the customer app stores the JWT for authenticated requests.
- Add menu items to a server-backed cart, change quantities, and remove items.
- Submit an order with delivery details and choose cash on delivery or Stripe Checkout.
- Review order history and payment/order status.
- Use the responsive customer interface on desktop and mobile.

### Admin interface (`admin/`)

- Add menu items with an uploaded food photo, description, category, price, rating, and hearts.
- Review and remove menu items.
- View customer orders and their line items, quantities, totals, payment details, and delivery status.
- Update an order's status.

### Backend (`Backend/`)

- Express REST API backed by MongoDB/Mongoose.
- JWT-based customer authentication and bcrypt password hashing.
- Menu-item image uploads stored under `Backend/uploads/` and served from `/uploads`.
- Cart and order endpoints, including Stripe Checkout session creation and payment confirmation.

## Technology

- **Customer and admin apps:** React 19, Vite, Tailwind CSS
- **API:** Node.js, Express 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens and bcryptjs
- **Payments:** Stripe Checkout
- **Deployment:** Render

## Repository layout

```text
FoodiesWeb/
├── Backend/       # Express API, MongoDB models, controllers, routes, uploads
├── Frontwork/     # Customer-facing React/Vite app
├── admin/         # Admin React/Vite app
└── README.md
```

Each application has its own `package.json` and dependencies. Install and run each app from its own directory.

## Requirements

- Node.js (LTS recommended) and npm
- A MongoDB connection string
- A Stripe secret key for online checkout (Stripe test keys are suitable for development)

## Configuration

Create `Backend/.env` (do not commit it) with the backend settings:

```env
MONGODB_URL=mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
STRIPE_SECRET_KEY=sk_test_replace_with_your_stripe_test_key
FRONTEND_URL=http://localhost:5173
PORT=4000
```

`MONGODB_URL` and `JWT_SECRET` are required for normal operation. `STRIPE_SECRET_KEY` is needed for online checkout; cash on delivery does not use Stripe. `FRONTEND_URL` is used to construct Stripe's success and cancel URLs. The API defaults to port `4000` if `PORT` is omitted.

The frontends currently use the deployed API URL (`https://foodiesweb-1.onrender.com`) in their API requests. To run them against a local API instead, update those API base URLs in the frontend/admin source and allow the local Vite origins in the backend CORS list.

### Persisting uploaded menu photos on Render

The backend stores uploaded photos on disk. Render's default service filesystem is temporary, so configure a persistent disk for the backend service before uploading menu photos:

1. Attach a persistent disk to the backend service and set its mount path to `/var/data`.
2. Add the backend environment variable `UPLOADS_DIR=/var/data/uploads`.
3. Redeploy the backend, then upload any photos that were already missing.

The backend reads and serves uploads from `UPLOADS_DIR`. Without a persistent disk, uploaded image files may disappear when the service restarts or redeploys, even though their menu records remain in MongoDB.

## Run locally

Open three terminals from the repository root.

### 1. Start the API

```powershell
cd Backend
npm install
npm start
```

The API starts on `http://localhost:4000` after it connects to MongoDB.

### 2. Start the customer website

```powershell
cd Frontwork
npm install
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`).

### 3. Start the admin interface

```powershell
cd admin
npm install
npm run dev -- --port 5174
```

Open the URL Vite prints (normally `http://localhost:5174`). The admin routes are `/` (add item), `/list` (menu items), and `/orders` (orders).

## Main API routes

| Route | Purpose |
| --- | --- |
| `POST /api/user/register` | Register a customer |
| `POST /api/user/login` | Sign in and receive a JWT |
| `GET /api/items` | List menu items |
| `POST /api/items` | Upload and create a menu item |
| `GET /api/cart` | Retrieve the signed-in customer's cart |
| `POST /api/cart` | Add an item to the cart |
| `POST /api/orders` | Create an order |
| `GET /api/orders` | Retrieve the signed-in customer's orders |
| `GET /api/orders/getall` | Retrieve orders for the admin interface |
| `PUT /api/orders/update/:id` | Update an order's status |

Authenticated customer routes expect `Authorization: Bearer <token>`. Menu images are served under `/uploads`.

## Checks

Run the frontend lint/build checks from each app directory:

```powershell
npm run lint
npm run build
```

The backend package currently provides a start script but no dedicated test or lint script.
