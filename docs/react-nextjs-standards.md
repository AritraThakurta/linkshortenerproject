# React & Next.js Standards

## Overview
This project uses **Next.js 16.2.1** (with breaking changes) and **React 19.2.4**. Always refer to the latest Next.js documentation in `node_modules/next/dist/docs/` before implementing features.

⚠️ **Critical**: This version of Next.js has breaking changes. Do not rely on training data older than the current release.

## App Router (Not Pages Router)

- All new code uses the **App Router** (in the `app/` directory)
- The `app/` directory contains page layouts and route handlers
- Follow the hierarchical folder structure: `app/[route]/page.tsx`

```typescript
// ✅ DO: Use App Router with proper structure
// app/links/[id]/page.tsx
export default function LinkPage({ params }: { params: { id: string } }) {
  return <div>Link {params.id}</div>;
}
```

## Component Standards

### Functional Components
- **Always use functional components** (no class components)
- Use hooks for state and side effects
- Prefer arrow functions for consistency

```typescript
// ✅ DO: Functional component with hooks
export interface LinkCardProps {
  link: Link;
  onDelete: (id: string) => Promise<void>;
}

export function LinkCard({ link, onDelete }: LinkCardProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(link.id);
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg">
      <p>{link.shortCode}</p>
      <button onClick={handleDelete} disabled={isDeleting}>
        Delete
      </button>
    </div>
  );
}
```

### Server Components (Default)

- Components in `app/` are **Server Components by default**
- Use Server Components for data fetching, database queries, and secrets
- Minimize client-side JavaScript

```typescript
// ✅ DO: Server Component for data fetching
// app/links/page.tsx
export default async function LinksPage() {
  const links = await getLinks();

  return (
    <div>
      {links.map((link) => (
        <LinkCard key={link.id} link={link} />
      ))}
    </div>
  );
}
```

### Client Components

- Mark interactive components with `"use client"` at the top
- Keep Client Components small and focused on interactivity
- Lift expensive computations to the server when possible

```typescript
// ✅ DO: Client Component for interactivity
"use client";

import React from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={handleCopy}>
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}
```

## Hooks Best Practices

### useEffect

```typescript
// ✅ DO: Specify dependencies
React.useEffect(() => {
  const timer = setTimeout(() => {
    setMessage("Ready");
  }, 1000);

  return () => clearTimeout(timer); // Cleanup
}, [dependency]); // Explicit dependency array

// ❌ DON'T: Omit dependency array
React.useEffect(() => {
  // This runs after EVERY render
  fetchData();
});

// ❌ DON'T: Empty dependency array if effect depends on props
React.useEffect(() => {
  // Only runs once, but depends on userId
  fetchUser(userId);
}, []); // ← Missing userId dependency
```

### useState

```typescript
// ✅ DO: Descriptive state names
const [links, setLinks] = React.useState<Link[]>([]);
const [isLoading, setIsLoading] = React.useState(false);
const [error, setError] = React.useState<string | null>(null);

// ✅ DO: Use function form for computed state
const [count, setCount] = React.useState(() => getInitialCount());
```

### Other Hooks
- `useCallback` for memoizing callbacks passed to child components
- `useMemo` for expensive computations (use sparingly)
- `useRef` for DOM access or mutable values

## Server Actions

Server Actions enable running server code from Client Components without creating an API route.

```typescript
// ✅ DO: Define Server Actions with proper typing
"use server";

export async function createLink(
  originalUrl: string
): Promise<{ success: boolean; shortCode?: string; error?: string }> {
  try {
    const shortCode = generateShortCode();
    const link = await db.links.create({
      shortCode,
      originalUrl,
    });
    return { success: true, shortCode: link.shortCode };
  } catch (error) {
    return { success: false, error: "Failed to create link" };
  }
}

// Usage in Client Component:
"use client";

export function CreateLinkForm() {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget);
    const url = formData.get("url") as string;
    const result = await createLink(url);
  };
}
```

## Route Handlers

Use Route Handlers for API endpoints.

```typescript
// ✅ DO: Type-safe Route Handlers
// app/api/links/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const links = await getLinks();
    return NextResponse.json(links);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch links" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  // Validate and create link
  return NextResponse.json(link, { status: 201 });
}
```

## Metadata

Use the Metadata API for SEO and open graph tags.

```typescript
// ✅ DO: Export metadata in page/layout
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Link Shortener | Create & Share Links",
  description: "A simple and fast link shortener application",
  openGraph: {
    title: "Link Shortener",
    description: "A simple and fast link shortener application",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

## Authentication with Clerk

The project uses Clerk for authentication.

```typescript
// ✅ DO: Wrap app with ClerkProvider
"use client";

import { ClerkProvider } from "@clerk/nextjs";

export function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html>
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}

// ✅ DO: Check authentication in Server Components
import { auth } from "@clerk/nextjs/server";

export default async function ProtectedPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  return <Dashboard userId={userId} />;
}
```

## Image Optimization

Use Next.js Image component for optimization.

```typescript
// ✅ DO: Use Next.js Image
import Image from "next/image";

export function Avatar({ src, alt }: { src: string; alt: string }) {
  return (
    <Image src={src} alt={alt} width={40} height={40} className="rounded-full" />
  );
}
```

## Next.js File Conventions

- `layout.tsx` - Shared layout for routes
- `page.tsx` - Route page component
- `route.ts` - API route handler
- `error.tsx` - Error boundary
- `loading.tsx` - Loading UI
- `not-found.tsx` - 404 page
- `globals.css` - Global styles

## Import Paths

Always use path aliases defined in `tsconfig.json`:

```typescript
// ✅ DO: Use path aliases
import { Link } from "@/db/schema";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ❌ DON'T: Use relative paths for cross-directory imports
import { Button } from "../../../components/ui/button";
```

## CSS and Styling

- **Tailwind CSS 4** is the primary styling solution
- Use Tailwind utility classes for styling
- Avoid inline CSS or CSS Modules unless necessary
- Use `cn()` utility for conditional classes

```typescript
// ✅ DO: Use Tailwind with cn() for conditionals
import { cn } from "@/lib/utils";

export function Button({
  variant = "default",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded-lg font-medium transition-colors",
        variant === "primary" && "bg-blue-600 text-white hover:bg-blue-700",
        variant === "secondary" && "bg-gray-200 text-gray-900 hover:bg-gray-300",
        className
      )}
      {...props}
    />
  );
}
```

## Performance Considerations

- Keep components small and focused
- Use React.memo() sparingly for expensive renders
- Avoid unnecessary re-renders with proper dependency arrays
- Lazy load components with `React.lazy()` when appropriate
- Optimize images with Next.js Image component

