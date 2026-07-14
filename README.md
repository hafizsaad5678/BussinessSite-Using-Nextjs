# Next.js E-Commerce Template

A complete, production-ready e-commerce template built with **Next.js 16 (App Router)**, **Drizzle ORM**, and **PostgreSQL**. Features a fully functioning admin dashboard, shopping cart, checkout flow, manual payment gateways, and real-time state synchronization.

## Features

- **Full-stack Next.js 16**: Utilizes Server Actions and React Server Components for maximum performance and SEO.
- **Robust Database Schema**: Built with Drizzle ORM and PostgreSQL.
- **Dynamic Site Settings**: Manage branding, contact info, and payment methods (Bank Transfer, Mobile Wallets) directly from the admin panel.
- **Admin Dashboard**: Full CRUD for products, categories, orders, reviews, and dynamic site configurations.
- **Optimized Media**: Client-side image compression built in to ensure fast load times and save storage costs.
- **Authentication**: Custom JWT/cookie-based session management using `iron-session`.

## Requirements
- **Node.js**: v18+
- **Database**: PostgreSQL database (e.g., Neon, DigitalOcean, Supabase).
- **Package Manager**: `bun` (recommended) or `npm`/`pnpm`.

## Getting Started

1. **Clone & Install**
   ```bash
   bun install
   ```

2. **Environment Setup**
   Copy the `.env.example` file to create a `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your `DATABASE_URL` and `SESSION_SECRET`.

3. **Database Migration**
   Push the schema to your PostgreSQL database:
   ```bash
   bunx drizzle-kit push
   ```

4. **Start Development Server**
   ```bash
   bun run dev
   ```

## Deployment
This project is optimized for deployment on **Vercel**:
1. Connect your GitHub repository to Vercel.
2. In the Vercel project settings, add the Environment Variables from your `.env.local` file.
3. Deploy! Vercel will automatically build and host the application.
