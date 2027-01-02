# FindIt | Lost and Found Web Platform

FindIt connects people who have lost belongings with people who have found them.

**Live demo:** https://findit-d6sd.vercel.app

## Features

- Report lost or found items with a photo, location and date
- Search, filter and sort reports
- Claim a found item, or respond "I found this" to a lost one
- Approve or reject requests for your own listings
- Contact emails shared only after approval
- Mark items as returned
- Archive open listings after 90 days, with a renew option
- Export your reports to CSV
- Responsive, Apple-inspired dark interface

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Styling | Tailwind CSS, Lucide icons |
| Backend | Supabase (Auth, PostgreSQL, Storage) |
| Hosting | Vercel |

## Getting started

### Prerequisites

- Node.js and npm
- A Supabase project

### Installation

```bash
git clone https://github.com/Yash210307/Findit.git
cd Findit
npm install
```

Create `.env.local` in the project root, using the variable names in `.env.example`. For example:

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Then start the app:

```bash
npm run dev
```

## Supabase setup

| Resource | Main columns or purpose |
|---|---|
| `items` table | `id`, `user_id`, `title`, `description`, `category`, `type`, `status`, `location`, `event_date`, `image_url`, `created_at`, `expires_at` |
| `claims` table | `id`, `item_id`, `claimant_id`, `message`, `status`, `created_at` |
| `item-images` bucket | Item photos (public URLs) |
| `get_claim_contact` function | Returns the other person's email for an approved claim |

- Item statuses: `open`, `claimed`, `resolved`, `returned`
- Claim statuses: `pending`, `approved`, `rejected`
- Enable Row Level Security on both tables and add suitable policies.
- Never expose the `service_role` key in the frontend.

## Project structure

```text
src/
├── components/   # Navbar, Hero, Stats, Footer, ItemCard, ContactButton
├── context/      # Authentication context
├── lib/          # Supabase client
├── pages/        # Application pages
├── routes/       # Protected route
├── App.jsx
├── index.css
└── main.jsx
```

## Deployment

1. Import the repository into Vercel with the Vite preset.
2. Add the environment variables.
3. In Supabase, set the Site URL and Redirect URLs to your Vercel address.
4. Keep `vercel.json` in the root so page refreshes work.

## Roadmap

- Email reminders before a listing is archived

## Author

[Yash210307](https://github.com/Yash210307)