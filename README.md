# CMS Knowledge Center — Tracking Code Generator

Internal app for generating unique **ICID**, **LID**, and **ECID** campaign tracking codes.

## Local setup

```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated visits redirect to `/login`.

### Seed admin (change after first login)

- Email: `admin@cms.local`
- Password: `ChangeMe123!`

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Prisma + SQLite · Auth.js (credentials; SSO/LDAP-ready)

See `SPEC.md` for the full product brief.
