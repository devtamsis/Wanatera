# WANATERA — Yayasan Wanatani Sejahtera Indonesia

Official web platform and content management dashboard for **Yayasan Wanatani Sejahtera Indonesia (Wanatera)**.

> *"Empowering People Restoring Landscapes"*

## Features

- **Institutional Editorial Website**: Built with Next.js App Router, React 19, TypeScript, and Tailwind CSS v4.
- **Bilingual Switcher (`ID | EN`)**: Persistent Indonesian/English toggle in the main navigation bar and full-screen menu overlay via cookie (`wanatera_lang`) and SSR.
- **Dynamic Content & SQLite Backend**: Persistent local database (`node:sqlite`, auto-initialized and seeded at `data/wanatera.sqlite`).
- **Public Sections**: Home, About (Vision, Mission, Governance Structure & Executive Team), Our Works (5 Programs + Detail Pages), Organizational Policies (PDF repository), Field Documentation Gallery & Lightbox, Publications & News, Contact Form, Social Media, and Customer Service with FAQ.
- **Protected Admin Dashboard**: 14 management modules (Overview, Home, About, Programs, Policies, Documentation, Statistics, Articles, Contact, Social Media, Navbar, Settings, Admins & Roles, Inbox) protected by server-side `scrypt` password hashing and `HttpOnly` session cookies.

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and set your own `ADMIN_PASSWORD`:

   ```bash
   cp .env.example .env.local
   ```

3. **Run in development**

   ```bash
   npm run dev
   ```

4. **Build and run in production**

   ```bash
   npm run build
   npm run start
   ```

The server listens on port `8080` by default (`http://localhost:8080`).

## Contact

- **Address**: Jl. Letjen M.T. Haryono No. 27, South Jakarta, Indonesia
- **Email**: team@wanatera.org
- **Instagram**: [@wanatera.id](https://instagram.com/wanatera.id)
