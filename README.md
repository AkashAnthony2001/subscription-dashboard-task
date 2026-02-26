# Subscription Management Dashboard

A full-stack SaaS subscription management dashboard built with React, Node.js, Express, and PostgreSQL.

## 🚀 Tech Stack

**Frontend:** React 18 + Vite + TailwindCSS + Redux Toolkit  
**Backend:** Node.js + Express.js + Prisma ORM  
**Database:** PostgreSQL  
**Auth:** JWT (Access + Refresh Tokens)

## 📁 Project Structure

```
├── server/          # Node.js + Express backend
│   ├── prisma/      # Prisma schema & seed
│   └── src/
│       ├── middleware/
│       ├── routes/
│       └── lib/
└── client/          # React + Vite frontend
    └── src/
        ├── components/
        ├── pages/
        ├── store/
        └── api/
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+
- PostgreSQL running locally

### Backend Setup

```bash
cd server
npm install

# Configure environment
cp .env.example .env
# Edit .env and set your DATABASE_URL

# Push schema and seed database
npm run db:push
npm run db:seed

# Start dev server
npm run dev
```

The API will be available at `http://localhost:5000`

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## 🔑 Default Admin Account

After seeding, an admin account is created:

- **Email:** admin@dashboard.com
- **Password:** Admin@123

## 📡 API Endpoints

| Method | Route                      | Access        |
| ------ | -------------------------- | ------------- |
| POST   | `/api/auth/register`       | Public        |
| POST   | `/api/auth/login`          | Public        |
| POST   | `/api/auth/refresh`        | Public        |
| GET    | `/api/plans`               | Public        |
| POST   | `/api/subscribe/:planId`   | Authenticated |
| GET    | `/api/my-subscription`     | Authenticated |
| GET    | `/api/admin/subscriptions` | Admin only    |
| GET    | `/api/admin/users`         | Admin only    |

## 📄 Pages

- `/login` - User login
- `/register` - User registration
- `/plans` - Available subscription plans
- `/dashboard` - User's current plan & stats
- `/admin/subscriptions` - Admin: all subscriptions

## 📝 Contact

- **Name:** Anthony Akash
- **Email:** [EMAIL_ADDRESS]
- **Phone:** +91 7710724461