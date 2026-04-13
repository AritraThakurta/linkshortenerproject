# Database Standards

## Overview
This project uses **Drizzle ORM** with **Neon Serverless PostgreSQL**. All database interactions must follow strict patterns for type safety and data integrity.

## Schema Definition

### Schema File Structure
- All database schemas are defined in `db/schema.ts`
- Use Drizzle table definitions with full type safety
- Always include timestamps and meaningful field constraints

```typescript
// ✅ DO: Complete schema with constraints and types
import { pgTable, text, timestamp, serial, integer, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const links = pgTable(
  "links",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    shortCode: text("short_code").notNull().unique(),
    originalUrl: text("original_url").notNull(),
    description: text("description"),
    clickCount: integer("click_count").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    userIdIdx: index("links_user_id_idx").on(table.userId),
    shortCodeIdx: index("links_short_code_idx").on(table.shortCode),
  })
);

export type Link = typeof links.$inferSelect;
export type InsertLink = typeof links.$inferInsert;
```

### Table Naming Conventions
- Use **snake_case** for column names
- Use **lowercase plural nouns** for table names
- Use descriptive names that indicate purpose

```typescript
// ✅ DO: Clear naming
pgTable("user_links", { user_id: text() })
pgTable("link_analytics", { link_id: integer() })

// ❌ DON'T: Ambiguous or vague names
pgTable("data", { val: text() })
pgTable("u_l", { uid: text() })
```

### Column Constraints

```typescript
// ✅ DO: Use appropriate constraints
export const users = pgTable("users", {
  id: text("id").primaryKey(), // Primary key
  email: text("email").notNull().unique(), // Not null + Unique
  username: text("username").notNull().unique(), // Unique username
  isActive: boolean("is_active").default(true).notNull(), // Default value
  role: text("role").default("user").notNull(), // Enum-like with default
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});
```

### Field Types

```typescript
// ✅ DO: Use appropriate Postgres types
import {
  pgTable,
  text,
  integer,
  boolean,
  decimal,
  timestamp,
  json,
  pgEnum,
} from "drizzle-orm/pg-core";

export const analytics = pgTable("analytics", {
  // Text fields
  description: text("description"),
  // Numeric fields
  viewCount: integer("view_count").default(0),
  revenue: decimal("revenue", { precision: 10, scale: 2 }),
  // Boolean fields
  isPublic: boolean("is_public").default(false),
  // Date/Time fields
  createdAt: timestamp("created_at", { withTimezone: true }),
  // JSON fields (for flexible data)
  metadata: json("metadata").$type<Record<string, unknown>>(),
});
```

### Type Inference

Always export inferred types for use in application code:

```typescript
// ✅ DO: Export inferred types
export const links = pgTable("links", { /* ... */ });

// Select type (the shape when reading from DB)
export type Link = typeof links.$inferSelect;

// Insert type (the shape when creating records)
export type InsertLink = typeof links.$inferInsert;

// Usage in functions:
async function createLink(data: InsertLink): Promise<Link> {
  // ...
}
```

## Database Queries

### Using Drizzle ORM

```typescript
// ✅ DO: Type-safe queries with Drizzle
import { db } from "@/db/index";
import { links, eq } from "@/db/schema";

// Simple select
async function getLink(shortCode: string): Promise<Link | undefined> {
  const result = await db.query.links.findFirst({
    where: eq(links.shortCode, shortCode),
  });
  return result;
}

// Select with filters
async function getUserLinks(userId: string): Promise<Link[]> {
  const results = await db
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt));
  return results;
}

// Insert
async function createLink(data: InsertLink): Promise<Link> {
  const result = await db
    .insert(links)
    .values(data)
    .returning();
  return result[0];
}

// Update
async function updateClickCount(
  shortCode: string,
  clickCount: number
): Promise<void> {
  await db
    .update(links)
    .set({ clickCount })
    .where(eq(links.shortCode, shortCode));
}

// Delete
async function deleteLink(id: number): Promise<void> {
  await db.delete(links).where(eq(links.id, id));
}
```

### Complex Queries

```typescript
// ✅ DO: Join queries
import { and, or, desc } from "drizzle-orm";

async function getActiveUserLinks(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(links)
    .where(
      and(
        eq(links.userId, userId),
        eq(links.isActive, true)
      )
    )
    .orderBy(desc(links.clickCount));
}

// ✅ DO: Aggregation queries
import { count, sum } from "drizzle-orm";

async function getUserStats(userId: string) {
  const result = await db
    .select({
      linkCount: count(links.id),
      totalClicks: sum(links.clickCount),
    })
    .from(links)
    .where(eq(links.userId, userId));
  
  return result[0];
}
```

## Database Connection

### Connection Pool Setup

```typescript
// db/index.ts
import { drizzle } from "drizzle-orm/neon-http";
import { NeonQueryFunction } from "@neondatabase/serverless";

// ✅ DO: Create single DB instance
export const db = drizzle(
  process.env.DATABASE_URL,
  { schema: require("./schema") }
);

// Use db instance throughout the app
export async function getLink(shortCode: string) {
  return db.query.links.findFirst({
    where: (links, { eq }) => eq(links.shortCode, shortCode),
  });
}
```

### Environment Variables

```bash
# .env.local
DATABASE_URL=postgresql://user:password@host/dbname
```

## Data Validation

Use Zod or similar for runtime validation:

```typescript
// ✅ DO: Validate data before database operations
import { z } from "zod";

const CreateLinkSchema = z.object({
  originalUrl: z.string().url("Must be valid URL"),
  description: z.string().max(500).optional(),
});

async function createLink(data: unknown) {
  const validatedData = CreateLinkSchema.parse(data);
  
  const link = await db
    .insert(links)
    .values({
      ...validatedData,
      shortCode: generateShortCode(),
      userId: getCurrentUserId(),
    })
    .returning();
  
  return link[0];
}
```

## Transactions

Use transactions for operations that must succeed or fail together:

```typescript
// ✅ DO: Use transactions for related operations
async function transferLink(
  linkId: number,
  fromUserId: string,
  toUserId: string
): Promise<void> {
  await db.transaction(async (tx) => {
    // All operations must succeed or all rollback
    const link = await tx
      .update(links)
      .set({ userId: toUserId })
      .where(and(eq(links.id, linkId), eq(links.userId, fromUserId)))
      .returning();
    
    if (link.length === 0) {
      throw new Error("Unauthorized: Link not found or user mismatch");
    }
  });
}
```

## Performance Best Practices

### Indexes
- Always add indexes for frequently filtered columns
- Add composite indexes for common filter combinations

```typescript
// ✅ DO: Define indexes in schema
export const links = pgTable(
  "links",
  { /* ... */ },
  (table) => ({
    userIdIdx: index("links_user_id_idx").on(table.userId),
    shortCodeIdx: index("links_short_code_idx").on(table.shortCode),
    userCreatedIdx: index("links_user_created_idx").on(
      table.userId,
      table.createdAt
    ),
  })
);
```

### Query Optimization
- Use `select()` to fetch only needed columns
- Use pagination for large result sets
- Avoid N+1 queries with proper joining

```typescript
// ✅ DO: Select specific columns
const userLinkCodes = await db
  .select({
    shortCode: links.shortCode,
    clickCount: links.clickCount,
  })
  .from(links)
  .where(eq(links.userId, userId))
  .limit(50);
```

## Migration Management

### Creating Migrations

```bash
# Generate migration after schema changes
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate
```

### Migration Workflow
1. Update schema in `db/schema.ts`
2. Run `npx drizzle-kit generate` to create migration
3. Review generated migration SQL
4. Test in development environment
5. Deploy and apply migration in production

## Error Handling

```typescript
// ✅ DO: Handle database errors appropriately
async function getLink(shortCode: string): Promise<Link | null> {
  try {
    const result = await db.query.links.findFirst({
      where: (links, { eq }) => eq(links.shortCode, shortCode),
    });
    return result || null;
  } catch (error) {
    if (error instanceof Error) {
      console.error("Database query failed:", error.message);
      throw new Error("Failed to retrieve link");
    }
    throw error;
  }
}
```

## Common Patterns

### Soft Deletes
```typescript
// ✅ DO: Use deletedAt for soft deletes
export const links = pgTable("links", {
  // ... other fields
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

// Query only active records
const activeLinks = await db
  .select()
  .from(links)
  .where(isNull(links.deletedAt));
```

### Timestamps
```typescript
// ✅ DO: Include audit timestamps
export const links = pgTable("links", {
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  // Update updatedAt on changes
});
```

