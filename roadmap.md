# MEGA Marketplace — Upgrade Roadmap

- [ ] Database migration: grant `super_admin` to `abdelmadjidalliche@gmail.com`, fix all RLS/security vulnerabilities (legacy claim, banned users, profile fields, reports, conversations, notifications, storage, RPC probing, public seller profiles view), create `delivery_companies` and `platform_settings` tables with default Algerian couriers
- [ ] Update `src/lib/auth.tsx` with `isSuperAdmin` and `isBanned` state
- [ ] Update `src/lib/marketplace.ts`, `src/components/AdForm.tsx`, `src/routes/search.tsx`, `src/routes/ads.$id.tsx`, `src/components/AdCard.tsx` to use dynamic `delivery_companies`, safe `public_seller_profiles`, and improved listing options
- [ ] Upgrade Admin & Super Admin Command Center (`/admin`, `/super-admin`, `/admin/delivery`, `/admin/settings`, `/admin/users` with verify/role management, `/admin/listings` with approve/reject/status/feature)
- [ ] Fix all strict ESLint/Oxlint errors (`bun run lint` clean) and verify tests (`bunx vitest run`)
- [ ] Verify security scan, build-errors.log, and live app flow in browser