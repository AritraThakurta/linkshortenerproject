# Code Style & Best Practices

## Overview
This document outlines the general code style, naming conventions, and best practices for all code in this project.

## Naming Conventions

### Variables and Constants

```typescript
// ✅ DO: Use camelCase for variables
const userName = "John";
let isActive = true;
let clickCount = 0;

// ✅ DO: Use UPPER_SNAKE_CASE for constants
const MAX_RETRIES = 3;
const API_BASE_URL = "https://api.example.com";
const DEFAULT_TIMEOUT = 5000;

// ✅ DO: Boolean variables start with is/has/should
const isLoading = false;
const hasError = true;
const shouldRetry = true;

// ❌ DON'T: Vague or single-letter names
const x = 10; // ← What is x?
const d = new Date(); // ← Use 'date' or 'createdAt'
const e = ""; // ← Error message? Event? Entry?
```

### Functions

```typescript
// ✅ DO: Use camelCase, descriptive verbs
function getUserName(userId: string): string { }
function calculateTotalClicks(links: Link[]): number { }
function createLink(data: CreateLinkInput): Promise<Link> { }
function fetchUserData(userId: string): Promise<User> { }
function validateEmail(email: string): boolean { }

// ❌ DON'T: Vague names or abbreviations
function getX(u: string) { } // ← Unclear
function proc(d: any) { } // ← Ambiguous
function f1() { } // ← No meaning
```

### Classes and Interfaces

```typescript
// ✅ DO: Use PascalCase for classes, interfaces, types
interface UserProfile { }
class LinkService { }
type ApiResponse<T> = { }

// ✅ DO: Prefix interfaces with 'I' only if necessary (optional)
// Either style is acceptable:
interface ILinkRepository { }
interface LinkRepository { } // Also acceptable
```

### File Naming

```
// ✅ DO: Descriptive file names matching exports
// components/LinkCard.tsx
export function LinkCard() { }

// utils/urlValidator.ts
export function validateUrl(url: string) { }

// services/LinkService.ts
export class LinkService { }

// ❌ DON'T: Generic or unclear names
// components/X.tsx
// utils/helper.ts
// data.ts
```

## Code Formatting

### Spacing and Indentation

```typescript
// ✅ DO: Use 2-space indentation (configured in ESLint)
function exampleFunction() {
  const value = 10;
  
  if (value > 5) {
    console.log("Greater than 5");
  }
}

// ✅ DO: Add blank lines between logical sections
function processLinks(links: Link[]): LinkStats {
  // Validation
  if (!links?.length) {
    return { count: 0, totalClicks: 0 };
  }

  // Processing
  const result = links.reduce(
    (acc, link) => ({
      count: acc.count + 1,
      totalClicks: acc.totalClicks + link.clickCount,
    }),
    { count: 0, totalClicks: 0 }
  );

  return result;
}
```

### Line Length

- Keep lines under 100 characters when practical
- Exceed if readability improves (e.g., long URL strings)
- Break long function calls across multiple lines

```typescript
// ✅ DO: Break long lines
const result = await db
  .select()
  .from(links)
  .where(
    and(
      eq(links.userId, userId),
      gt(links.clickCount, 0)
    )
  )
  .orderBy(desc(links.createdAt))
  .limit(10);

// ❌ DON'T: Overly long single line
const result = await db.select().from(links).where(and(eq(links.userId, userId), gt(links.clickCount, 0))).orderBy(desc(links.createdAt)).limit(10);
```

## Code Quality

### Comments

```typescript
// ✅ DO: Write self-documenting code (comments only when needed)
// Good: Clear function name
function generateUniqueShortCode(): string {
  return Math.random().toString(36).substring(7);
}

// ✅ DO: Add comments for complex logic or why something is done
// Generate short code with collision check (6 chars gives ~1.7M combinations)
function generateShortCode(): string {
  return Math.random().toString(36).substring(2, 8);
}

// ❌ DON'T: Obvious or unnecessary comments
const count = 0; // Set count to 0

// ✅ DO: Use JSDoc for public APIs
/**
 * Creates a new shortened link
 * @param originalUrl - The URL to shorten
 * @param userId - Owner of the link
 * @returns The created link object
 * @throws Error if URL is invalid
 */
export async function createLink(originalUrl: string, userId: string): Promise<Link> {
  // ...
}
```

### Early Returns

```typescript
// ✅ DO: Use early returns to reduce nesting
export async function getLink(shortCode: string): Promise<Link | null> {
  if (!shortCode) return null;
  
  const link = await db.query.links.findFirst({
    where: (links, { eq }) => eq(links.shortCode, shortCode),
  });
  
  if (!link) return null;
  
  return link;
}

// ❌ DON'T: Excessive nesting
export async function getBadLink(shortCode: string): Promise<Link | null> {
  if (shortCode) {
    const link = await db.query.links.findFirst({
      where: (links, { eq }) => eq(links.shortCode, shortCode),
    });
    if (link) {
      return link;
    }
  }
  return null;
}
```

### Error Handling

```typescript
// ✅ DO: Explicit error handling
async function fetchLink(shortCode: string): Promise<Link> {
  try {
    const result = await fetch(`/api/links/${shortCode}`);
    
    if (!result.ok) {
      throw new Error(`HTTP ${result.status}: Link not found`);
    }
    
    return result.json();
  } catch (error) {
    if (error instanceof Error) {
      console.error("Failed to fetch link:", error.message);
    }
    throw new Error("Failed to fetch link");
  }
}

// ✅ DO: Fail fast with error checks
export async function createLink(url: string): Promise<Link> {
  // Validate input first
  if (!url || typeof url !== "string") {
    throw new Error("Invalid URL provided");
  }
  
  if (!isValidUrl(url)) {
    throw new Error("URL must be valid HTTP(S) URL");
  }
  
  // Then perform operations
  const shortCode = generateShortCode();
  const link = await db.insert(links).values({ shortCode, originalUrl: url });
  
  return link;
}
```

## Import Organization

```typescript
// ✅ DO: Organize imports logically
// 1. External dependencies
import React from "react";
import { db } from "drizzle-orm";

// 2. Type imports (top of external imports)
import type { Link, User } from "@/db/schema";

// 3. Internal modules
import { createLink } from "@/services/LinkService";
import { useLinks } from "@/hooks/useLinks";

// 4. Relative imports
import { LinkCard } from "./LinkCard";

// ✅ DO: Use type-only imports for types
import type { Metadata } from "next";
import type { ReactNode } from "react";

// ❌ DON'T: Mix type and value imports
import { Link, db } from "@/db/schema"; // ← Link is a type

// ✅ DO: This is correct
import type { Link } from "@/db/schema";
import { db } from "drizzle-orm";
```

## Async/Await Patterns

```typescript
// ✅ DO: Use async/await for better readability
async function processLinkData(linkId: string): Promise<void> {
  const link = await getLink(linkId);
  if (!link) throw new Error("Link not found");
  
  const analytics = await fetchAnalytics(link.shortCode);
  await updateLinkStats(linkId, analytics);
}

// ✅ DO: Handle errors in async functions
async function safeGetLink(shortCode: string): Promise<Link | null> {
  try {
    return await getLink(shortCode);
  } catch (error) {
    console.error("Error fetching link:", error);
    return null;
  }
}

// ✅ DO: Run independent promises in parallel
const [links, analytics] = await Promise.all([
  getLinks(userId),
  getAnalytics(userId),
]);

// ❌ DON'T: Wait unnecessarily
const links = await getLinks(userId);
const analytics = await getAnalytics(userId); // Waits for links first
```

## Destructuring

```typescript
// ✅ DO: Use destructuring for cleaner code
interface User {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

// Object destructuring
function displayUser({ name, email }: User) {
  console.log(`${name} (${email})`);
}

// Array destructuring
const [first, second] = links;

// Nested destructuring
function processUserData({ profile: { name, email } }: ComplexUser) {
  // ...
}

// ✅ DO: Use defaults in destructuring
function createLink({ name, description = "No description" }: LinkInput) {
  // ...
}

// ❌ DON'T: Over-destructure or get unclear
const { a: x, b: { c: y }, d: z, e: w } = obj; // ← Confusing
```

## Ternary Operators

```typescript
// ✅ DO: Keep ternaries simple
const status = isActive ? "Active" : "Inactive";
const count = links?.length ?? 0;

// ✅ DO: Break complex ternaries across lines
const badge = isActive
  ? "Active"
  : isArchived
    ? "Archived"
    : "Draft";

// ❌ DON'T: Deeply nested ternaries
const status = a ? b ? c ? "x" : "y" : "z" : "w"; // ← Use if/else instead

// ✅ DO: Use if/else for complex logic
let renderContent;
if (isLoading) {
  renderContent = <LoadingSpinner />;
} else if (error) {
  renderContent = <ErrorMessage error={error} />;
} else {
  renderContent = <LinksList links={links} />;
}
```

## Object and Array Literals

```typescript
// ✅ DO: Use shorthand properties
const name = "John";
const email = "john@example.com";

const user = { name, email }; // ← Shorthand

// ✅ DO: Trailing commas in multi-line objects
const config = {
  timeout: 5000,
  retries: 3,
  debug: true, // ← Trailing comma
};

// ✅ DO: Use spread operator
const user = { id: "1", name: "John" };
const updatedUser = { ...user, email: "john@example.com" };

// ❌ DON'T: Unnecessary spread
const copy = { ...obj }; // ← Use Object.assign() or manual copy if needed
```

## Try-Catch Blocks

```typescript
// ✅ DO: Catch and handle specific errors
try {
  await someAsyncOperation();
} catch (error) {
  if (error instanceof ValidationError) {
    console.error("Validation failed:", error.message);
  } else if (error instanceof NetworkError) {
    console.error("Network failed:", error.message);
  } else if (error instanceof Error) {
    console.error("Unknown error:", error.message);
  }
}

// ✅ DO: Use finally for cleanup
let connection = null;
try {
  connection = await getConnection();
  // Perform operations
} finally {
  connection?.close();
}
```

## Constants and Enums

```typescript
// ✅ DO: Define constants at module level
const LINK_SHORT_CODE_LENGTH = 6;
const MAX_LINKS_PER_USER = 1000;
const API_TIMEOUT_MS = 5000;

// Export if used across modules
export const VALID_LINK_PROTOCOLS = ["http://", "https://"] as const;

// ✅ DO: Group related constants
const LIMITS = {
  MAX_SHORT_CODE_LENGTH: 20,
  MIN_SHORT_CODE_LENGTH: 3,
  MAX_LINKS_PER_USER: 1000,
};

// ✅ DO: Use union types instead of enums
type LinkStatus = "active" | "archived" | "expired";
type UserRole = "admin" | "user" | "guest";
```

## Testing Patterns

```typescript
// ✅ DO: Write descriptive test names
describe("LinkService", () => {
  it("should create a link with valid URL", async () => {
    // Arrange
    const url = "https://example.com";
    
    // Act
    const link = await createLink(url);
    
    // Assert
    expect(link.shortCode).toBeDefined();
    expect(link.originalUrl).toBe(url);
  });

  it("should throw error for invalid URL format", async () => {
    await expect(createLink("not-a-url")).rejects.toThrow();
  });
});
```

## ESLint Configuration

This project uses ESLint with Next.js and TypeScript configurations. Run:

```bash
npm run lint
```

Common ESLint rules enforced:
- No unused variables
- Proper TypeScript typing
- React best practices (hooks rules, key in lists, etc.)
- No explicit `any` types
- Consistent code formatting

## Additional Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [ESLint Configuration](./eslint.config.mjs)

