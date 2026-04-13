# Authentication Standards

## Overview

This application uses **Clerk** for all authentication and user management. **NO OTHER AUTH METHODS SHOULD BE USED** — not session-based auth, custom JWT solutions, or third-party alternatives.

Clerk provides a complete authentication system including login, signup, profile management, and multi-factor authentication (MFA).

---

## Core Rules

### ✅ DO

- **Use Clerk exclusively** for all authentication needs
- **Secure environment variables** - Store `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`
- **Call Clerk functions** in Server Components and Server Actions for secure operations
- **Use `currentUser()`** to get the authenticated user server-side
- **Use `useUser()`** hook in Client Components for user context
- **Protect routes** with Clerk middleware or Server-side checks

### ❌ DON'T

- **Create custom auth logic** - Don't implement your own JWT or session tokens
- **Use third-party auth providers** - No Auth0, Firebase Auth, or similar
- **Store passwords directly** - Let Clerk handle all credential management
- **Skip authentication checks** - Always verify user identity before sensitive operations
- **Expose secret keys** - Never commit `CLERK_SECRET_KEY` to version control

---

## Setup & Configuration

### Environment Variables

```bash
# Required in .env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key
```

### Middleware

Clerk middleware should be configured in the root of the application to protect routes:

```typescript
// middleware.ts (in app root)
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
```

---

## Usage Patterns

### Server-Side: Get Current User

```typescript
import { currentUser } from '@clerk/nextjs/server';

export default async function DashboardPage() {
  const user = await currentUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  return <div>Welcome, {user.firstName}!</div>;
}
```

### Client-Side: Get Current User

```typescript
'use client';

import { useUser } from '@clerk/nextjs';

export function UserProfile() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) return <div>Loading...</div>;
  if (!user) return <div>Not authenticated</div>;

  return <div>Hello, {user.fullName}</div>;
}
```

### Server Actions: Verify User

```typescript
'use server';

import { currentUser } from '@clerk/nextjs/server';

export async function createLink(title: string, url: string) {
  const user = await currentUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  // Proceed with creating link for user.id
  return await db.insert(links).values({
    title,
    url,
    userId: user.id,
  });
}
```

### API Routes: Protect Endpoints

```typescript
// app/api/links/route.ts
import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Return user-specific data
  return NextResponse.json({ userId: user.id });
}
```

### Sign In & Sign Up

Link to Clerk's built-in pages:

```typescript
import { SignInButton, SignUpButton } from '@clerk/nextjs';

export function AuthButtons() {
  return (
    <>
      <SignInButton />
      <SignUpButton />
    </>
  );
}
```

---

## Best Practices

1. **Always check authentication** before performing user-specific operations
2. **Use user.id as the primary key** when linking user data to the database
3. **Never pass `currentUser()` result to the client** — call it server-side only
4. **Protect sensitive routes** with Clerk middleware or explicit auth checks
5. **Handle sign-out properly** using Clerk's `<UserButton />` component
6. **Test authentication flows** thoroughly before deployment
7. **Monitor Clerk's documentation** for updates and new best practices

---

## References

- [Clerk Documentation](https://clerk.com/docs)
- [Clerk + Next.js Integration](https://clerk.com/docs/quickstarts/nextjs)
- [Clerk API Reference](https://clerk.com/docs/reference/backend-api)
