# Supabase Setup

## Password reset redirect URL

Add your reset password URL to **Supabase Dashboard** → **Authentication** → **URL Configuration** → **Redirect URLs**:
- `http://localhost:5173/reset-password` (for dev)
- `https://yourdomain.com/reset-password` (for production)

---

# Admin Access

## "Not authorized" when logging in as new admin

This happens because the `profiles` table either:
1. Has no row for your user, or
2. Your user's `role` is `'user'` instead of `'admin'`

## Quick fix: Make your user an admin

1. Go to **Supabase Dashboard** → **Authentication** → **Users**
2. Find your admin user and copy their **User UID** (UUID)
3. Go to **SQL Editor** and run:

```sql
-- Replace with your user's UUID
UPDATE public.profiles SET role = 'admin' WHERE id = 'paste-your-user-id-here';
```

**Or by email:**
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
```

4. If you get "0 rows updated", your profile doesn't exist. Run this first:

```sql
INSERT INTO public.profiles (id, name, email, role)
SELECT id, raw_user_meta_data->>'name', email, 'admin'
FROM auth.users
WHERE email = 'your-admin@example.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';
```

## Full setup (for new projects)

Run the migration file `migrations/001_profiles_and_admin.sql` in the SQL Editor. It will:
- Create the profiles table
- Auto-create a profile when users sign up
- Auto-assign `role = 'admin'` for `admin@gold.com` and `dubai@gold.com`
- Backfill profiles for existing users
