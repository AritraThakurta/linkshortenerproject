# TypeScript Standards

## Overview
This project enforces strict TypeScript standards to ensure type safety, maintainability, and catch errors at compile-time rather than runtime.

## Compiler Configuration

### Strict Mode
- **All TypeScript strict mode features are enabled** in `tsconfig.json`
- This includes: `strict`, `noEmit`, `esModuleInterop`, `isolatedModules`
- Never disable strict mode features unless absolutely necessary and with explicit approval

### Base Target and Libraries
- **Target**: ES2017
- **Module**: esnext
- **Module Resolution**: bundler
- **JSX**: react-jsx

## Type Annotations

### Required Type Annotations
```typescript
// ✅ DO: Explicit return types for functions
function getUserName(userId: string): string {
  return `user_${userId}`;
}

// ✅ DO: Explicit parameter types
const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
  console.log(event);
};

// ✅ DO: Explicit record/object types
interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

const user: UserProfile = {
  id: "1",
  name: "Jane",
  email: "jane@example.com",
  createdAt: new Date(),
};
```

### Implicit Types (Where Applicable)
```typescript
// ✅ OK: Obvious variable initialization (let TypeScript infer)
const count = 0; // Inferred as number
const name = "Link Shortener"; // Inferred as string
const isActive = true; // Inferred as boolean
```

## Interface vs Type

- **Use `interface`** for object shapes, component props, and extensible contracts
- **Use `type`** for unions, primitives, tuples, or when you need specific type operations

```typescript
// ✅ Interface for extensible contracts
interface BaseEntity {
  id: string;
  createdAt: Date;
}

interface Link extends BaseEntity {
  shortCode: string;
  originalUrl: string;
  clickCount: number;
}

// ✅ Type for unions and specific operations
type ApiResponse<T> = 
  | { success: true; data: T }
  | { success: false; error: string };
```

## Generics

- Use generics to write reusable, type-safe code
- Always constrain generics when possible
- Include default types where appropriate

```typescript
// ✅ DO: Use constrained generics
interface ApiRequest<T extends Record<string, unknown>> {
  data: T;
  timestamp: Date;
}

// ✅ DO: Use default generic types
interface Container<T = unknown> {
  value: T;
  isEmpty(): boolean;
}
```

## Async/Await

```typescript
// ✅ DO: Explicit Promise return types
async function fetchLink(shortCode: string): Promise<Link> {
  const response = await fetch(`/api/links/${shortCode}`);
  return response.json();
}

// ✅ DO: Handle errors appropriately
async function processLinks(): Promise<void> {
  try {
    await fetchLink("abc123");
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}
```

## Null and Undefined Handling

```typescript
// ✅ DO: Use optional chaining and nullish coalescing
const email = user?.profile?.email ?? "default@example.com";

// ✅ DO: Explicit null checks when necessary
if (user !== null && user !== undefined) {
  processUser(user);
}

// ✅ DO: Use optional properties
interface User {
  id: string;
  email: string;
  phone?: string; // Optional property
}
```

## Array Operations

```typescript
// ✅ DO: Type array contents
const links: Link[] = [];

// ✅ DO: Use Array methods with proper typing
const activeLinks = links.filter((link): link is Link => link.clickCount > 0);

// ✅ DO: Type function parameters in callbacks
links.forEach((link): void => {
  console.log(link.shortCode);
});
```

## Enums vs Union Types

- Prefer **union types** for better tree-shaking and type safety
- Use **enums** only when you need runtime values

```typescript
// ✅ PREFER: Union types
type LinkStatus = "active" | "archived" | "expired";

// ⚠️ USE WITH CAUTION: Enums
enum LinkStatus {
  Active = "active",
  Archived = "archived",
  Expired = "expired",
}
```

## Common Patterns

### Type Guards
```typescript
// ✅ DO: Create type guards for complex checks
function isLink(obj: unknown): obj is Link {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "shortCode" in obj &&
    "originalUrl" in obj
  );
}
```

### Readonly Properties
```typescript
// ✅ DO: Use readonly for immutable data
interface LinkConfig {
  readonly maxRetries: number;
  readonly timeout: number;
}
```

## Import Patterns

```typescript
// ✅ DO: Use path alias imports
import { cn } from "@/lib/utils";
import { Link } from "@/db/schema";

// ✅ DO: Type-only imports
import type { User, ApiResponse } from "@/types";
```

## Strict Checks to Enforce

- No `any` types (use `unknown` if necessary with proper type guards)
- No implicit `any`
- Always annotate function return types
- Use non-null assertion (`!`) sparingly and only when you're certain

