---
description: "Agent instructions for Link Shortener project development"
applyTo:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.json"
---

# Link Shortener Project - Agent Instructions

## Overview

This document contains coding standards and best practices for all LLMs working on the Link Shortener project. These instructions ensure consistency, type safety, performance, and maintainability across the codebase.

**IMPORTANT**: Read deprecation notices. Next.js 16.2.1 has breaking changes — refer to `node_modules/next/dist/docs/` before implementing features.

---

## 📋 Documentation Structure

All coding standards are documented in the `/docs` directory:

- **[docs/typescript-standards.md](./docs/typescript-standards.md)** - TypeScript type safety and language features
- **[docs/react-nextjs-standards.md](./docs/react-nextjs-standards.md)** - React components and Next.js framework patterns
- **[docs/auth-standards.md](./docs/auth-standards.md)** - Clerk authentication and user management
- **[docs/database-standards.md](./docs/database-standards.md)** - Drizzle ORM and PostgreSQL best practices
- **[docs/component-ui-standards.md](./docs/component-ui-standards.md)** - Component structure, Tailwind CSS, shadcn/ui
- **[docs/shadcn-ui-requirements.md](./docs/shadcn-ui-requirements.md)** - shadCN/UI component requirements and best practices
- **[docs/code-style-standards.md](./docs/code-style-standards.md)** - Naming conventions, code quality, formatting
- **[docs/api-data-standards.md](./docs/api-data-standards.md)** - API routes, validation, error handling

---

## 🎯 Core Principles

### 1. Type Safety First
- **Always use strict TypeScript** - No `any` types allowed
- Explicit return types on all functions
- Explicit parameter types for all function arguments
- Use interfaces/types for all object shapes

### 2. Next.js App Router
- All code uses the **App Router** (`app/` directory), not Pages Router
- Server Components are default; mark interactive components with `"use client"`
- Use Server Actions for database mutations
- Use Route Handlers for API endpoints

### 3. Database: Drizzle ORM + Neon PostgreSQL
- All queries use Drizzle ORM with full type safety
- Schemas defined in `db/schema.ts` with inferred types exported
- Always include indexes on frequently filtered columns
- Use migrations for all schema changes

### 4. UI: shadcn/ui + Tailwind CSS 4
- Use shadcn/ui components for consistency
- Tailwind CSS utilities for all styling
- Use `cn()` utility from `lib/utils.ts` for conditional classes
- Follow Radix UI accessibility patterns

### 5. Code Quality Standards
- Use descriptive naming (camelCase for variables, PascalCase for components)
- Early returns to reduce nesting
- Explicit error handling with try-catch
- Clear comments only for complex logic
- ESLint passes without warnings

---

## 📝 Key Standards Quick Reference

### TypeScript
```typescript
// ✅ DO: Explicit types everywhere
function createLink(url: string): Promise<Link> { }
interface LinkProps { id: string; title: string; }
const links: Link[] = [];

// ❌ DON'T: Implicit types
function createLink(url: any) { } // No return type
const data = []; // Inferred as any[]
```

### React Components
```typescript
// ✅ DO: Typed props interface
export interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary";
}

export function Button({ label, onClick, variant = "primary" }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}

// ✅ DO: Server Components by default
export default async function LinksPage() {
  const links = await getLinks(); // Server-side data fetch
  return <LinksList links={links} />;
}

// ✅ DO: Mark interactive components as Client Components
"use client";
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);
  return <button onClick={() => navigator.clipboard.writeText(text)}>Copy</button>;
}
```

### Database Queries
```typescript
// ✅ DO: Type-safe Drizzle queries
export type Link = typeof links.$inferSelect;

async function getUserLinks(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt));
}

// ✅ DO: Always include timestamps
export const links = pgTable("links", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});
```

### Component Styling
```typescript
// ✅ DO: Use Tailwind with cn() for conditionals
import { cn } from "@/lib/utils";

export function Card({ className, variant = "default", children }: CardProps) {
  return (
    <div
      className={cn(
        "p-4 rounded-lg border",
        variant === "elevated" && "shadow-lg",
        className
      )}
    >
      {children}
    </div>
  );
}
```

### API Routes
```typescript
// ✅ DO: Standard response wrapper
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, error: { message: "Unauthorized" } },
        { status: 401 }
      );
    }
    
    const links = await getLinks(userId);
    return NextResponse.json({ success: true, data: links });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { message: "Internal error" } },
      { status: 500 }
    );
  }
}
```

---

## 🔍 Code Review Checklist

Before submitting code, verify:

- [ ] **TypeScript**: All types explicitly defined, no implicit `any`
- [ ] **Functions**: Explicit return types and parameter types
- [ ] **Components**: Props interfaces exported, proper use of Server/Client components
- [ ] **Styling**: Uses Tailwind CSS, no inline styles
- [ ] **Database**: Drizzle ORM queries are type-safe, include indexes
- [ ] **Validation**: Input validated with Zod, proper error codes
- [ ] **Error Handling**: Try-catch blocks with specific error handling
- [ ] **Naming**: camelCase variables, PascalCase components, UPPER_SNAKE_CASE constants
- [ ] **Imports**: Path aliases used, organized logically
- [ ] **ESLint**: `npm run lint` passes without warnings
- [ ] **Documentation**: Comments only for complex logic, JSDoc for public APIs

---

## 🚀 Development Workflow

### Setup
```bash
npm install
npm run dev  # Start development server at localhost:3000
npm run lint # Check code quality
```

### Common Tasks

**Create a new component:**
1. Create file in `components/` with PascalCase name
2. Define props interface with explicit types
3. Use Tailwind CSS for styling
4. Export component function

**Create a database query:**
1. Update schema in `db/schema.ts` if needed
2. Use Drizzle ORM with proper types
3. Export inferred types: `export type Link = typeof links.$inferSelect`
4. Include proper error handling

**Create an API endpoint:**
1. Create route file in `app/api/[route]/route.ts`
2. Validate input with Zod
3. Use custom error codes for consistency
4. Return standard response format with status codes

---

## 📦 Tech Stack Reference

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| **Runtime** | Node.js | 18+ | |
| **Framework** | Next.js | 16.2.1 | App Router only, breaking changes! |
| **React** | React | 19.2.4 | Latest features, hooks only |
| **Language** | TypeScript | 5+ | Strict mode mandatory |
| **Database** | Neon PostgreSQL | Serverless | Via @neondatabase/serverless |
| **ORM** | Drizzle | 0.45.2+ | Type-safe queries |
| **Authentication** | Clerk | 7.0.7+ | Via @clerk/nextjs |
| **Styling** | Tailwind CSS | 4 | Via @tailwindcss/postcss |
| **UI Components** | shadcn/ui | 4.1.1+ | Radix UI + Tailwind |
| **Package Manager** | npm | Latest | |

---

## 🔗 Cross-Reference Your Work

When implementing features, **always refer to the relevant documentation**:

- **Building a component?** → Read [component-ui-standards.md](./docs/component-ui-standards.md)
- **Writing database logic?** → Read [database-standards.md](./docs/database-standards.md)
- **Creating an API?** → Read [api-data-standards.md](./docs/api-data-standards.md)
- **Using TypeScript?** → Read [typescript-standards.md](./docs/typescript-standards.md)
- **Questions about styling?** → Read [component-ui-standards.md](./docs/component-ui-standards.md)
- **Naming or style?** → Read [code-style-standards.md](./docs/code-style-standards.md)

---

## ⚠️ Critical Reminders

1. **Next.js Changes**: This is Next.js 16.2.1 - check `node_modules/next/dist/docs/` for breaking changes
2. **App Router Only**: No Pages Router - all routes go in `app/` directory
3. **TypeScript Strict**: Strict mode enabled, no `any` types allowed
4. **Server by Default**: React components in `app/` are Server Components unless marked `"use client"`
5. **Type Safety**: Always export types from schemas: `export type User = typeof users.$inferSelect`
6. **Timestamps**: Always include `createdAt` and `updatedAt` on tables
7. **Validation**: Use Zod for runtime validation before database operations
8. **Authentication**: Clerk is integrated; use `await auth()` in Server Components
9. **Styling**: Tailwind 4 is primary; use `cn()` for conditional classes
10. **Error Handling**: Use try-catch with specific error codes, not generic messages

---

## 📞 Need Help?

Check documentation in this order:
1. Relevant section in `/docs/` (listed above)
2. ESLint warnings: `npm run lint`
3. TypeScript errors in your editor
4. Next.js docs in `node_modules/next/dist/docs/`
5. Tool documentation (Drizzle, Clerk, Tailwind, React)
