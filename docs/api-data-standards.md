# API & Data Standards

## Overview
This document defines standards for API design, request/response handling, validation, and data structures used throughout the Link Shortener application.

## API Response Format

### Standard Response Structure

All API responses should follow a consistent structure:

```typescript
// ✅ DO: Consistent response format
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
  requestId?: string;
}

// Success response
const successResponse: ApiResponse<Link> = {
  success: true,
  data: {
    id: 1,
    shortCode: "abc123",
    originalUrl: "https://example.com",
    clickCount: 42,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  timestamp: new Date().toISOString(),
};

// Error response
const errorResponse: ApiResponse<null> = {
  success: false,
  error: {
    code: "LINK_NOT_FOUND",
    message: "The requested link does not exist",
    details: { shortCode: "xyz789" },
  },
  timestamp: new Date().toISOString(),
};
```

## HTTP Status Codes

Use appropriate HTTP status codes for all endpoints:

```typescript
// ✅ DO: Use correct status codes
// 200 OK - Successful GET, successful PUT/PATCH
// 201 Created - Successful POST that creates a resource
// 204 No Content - Successful DELETE, no response body
// 400 Bad Request - Invalid input, validation failed
// 401 Unauthorized - Missing or invalid authentication
// 403 Forbidden - Authenticated but lacks permission
// 404 Not Found - Resource doesn't exist
// 409 Conflict - Duplicate resource, conflict
// 422 Unprocessable Entity - Invalid data format
// 429 Too Many Requests - Rate limit exceeded
// 500 Internal Server Error - Server-side error

export async function GET(request: NextRequest) {
  try {
    const { shortCode } = request.nextUrl.searchParams;

    if (!shortCode) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_SHORT_CODE",
            message: "Parameter 'shortCode' is required",
          },
        },
        { status: 400 }
      );
    }

    const link = await getLink(shortCode);

    if (!link) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "LINK_NOT_FOUND",
            message: "Link not found",
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: link,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An internal error occurred",
        },
      },
      { status: 500 }
    );
  }
}
```

## Route Handler Patterns

### GET - Retrieve Resource(s)

```typescript
// ✅ DO: GET with filters and pagination
// app/api/links/route.ts
export async function GET(request: NextRequest) {
  const { userId } = await auth(); // Clerk authentication
  if (!userId) {
    return NextResponse.json(
      { success: false, error: { message: "Unauthorized" } },
      { status: 401 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "10");
  const skip = (page - 1) * limit;

  const links = await db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .limit(limit)
    .offset(skip)
    .orderBy(desc(linksTable.createdAt));

  const total = await db
    .select({ count: count() })
    .from(linksTable)
    .where(eq(linksTable.userId, userId));

  return NextResponse.json({
    success: true,
    data: links,
    pagination: {
      page,
      limit,
      total: total[0].count,
      pages: Math.ceil(total[0].count / limit),
    },
  });
}
```

### POST - Create Resource

```typescript
// ✅ DO: POST with validation
import { z } from "zod";

const CreateLinkSchema = z.object({
  originalUrl: z.string().url("Must be valid URL"),
  description: z.string().max(500).optional(),
  customCode: z.string().min(3).max(20).optional(),
});

type CreateLinkInput = z.infer<typeof CreateLinkSchema>;

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: { message: "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const validatedData = CreateLinkSchema.parse(body);

    // Check custom code availability
    if (validatedData.customCode) {
      const existing = await db.query.links.findFirst({
        where: (links, { eq }) => eq(links.shortCode, validatedData.customCode),
      });
      if (existing) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "CUSTOM_CODE_TAKEN",
              message: "Custom code is already taken",
            },
          },
          { status: 409 }
        );
      }
    }

    const link = await db
      .insert(linksTable)
      .values({
        userId,
        shortCode: validatedData.customCode || generateShortCode(),
        originalUrl: validatedData.originalUrl,
        description: validatedData.description,
      })
      .returning();

    return NextResponse.json(
      { success: true, data: link[0] },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid input",
            details: error.issues,
          },
        },
        { status: 422 }
      );
    }
    throw error;
  }
}
```

### PUT/PATCH - Update Resource

```typescript
// ✅ DO: PUT for full replacement, PATCH for partial
// app/api/links/[id]/route.ts
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: { message: "Unauthorized" } },
      { status: 401 }
    );
  }

  const UpdateLinkSchema = z.object({
    description: z.string().max(500).optional(),
    isArchived: z.boolean().optional(),
  });

  try {
    const body = await request.json();
    const validatedData = UpdateLinkSchema.parse(body);
    const linkId = parseInt(params.id);

    // Verify ownership
    const link = await db.query.links.findFirst({
      where: (l, { and, eq }) =>
        and(eq(l.id, linkId), eq(l.userId, userId)),
    });

    if (!link) {
      return NextResponse.json(
        { success: false, error: { message: "Link not found" } },
        { status: 404 }
      );
    }

    const updated = await db
      .update(linksTable)
      .set(validatedData)
      .where(eq(linksTable.id, linkId))
      .returning();

    return NextResponse.json(
      { success: true, data: updated[0] },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid input",
            details: error.issues,
          },
        },
        { status: 422 }
      );
    }
    throw error;
  }
}
```

### DELETE - Remove Resource

```typescript
// ✅ DO: DELETE with proper cleanup
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: { message: "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const linkId = parseInt(params.id);

    // Verify ownership
    const link = await db.query.links.findFirst({
      where: (l, { and, eq }) =>
        and(eq(l.id, linkId), eq(l.userId, userId)),
    });

    if (!link) {
      return NextResponse.json(
        { success: false, error: { message: "Link not found" } },
        { status: 404 }
      );
    }

    // Soft delete: update deletedAt timestamp
    await db
      .update(linksTable)
      .set({ deletedAt: new Date() })
      .where(eq(linksTable.id, linkId));

    return NextResponse.json(
      { success: true, data: null },
      { status: 204 }
    );
  } catch (error) {
    console.error("Delete failed:", error);
    return NextResponse.json(
      { success: false, error: { message: "Failed to delete link" } },
      { status: 500 }
    );
  }
}
```

## Input Validation

Use **Zod** for robust runtime validation:

```typescript
// ✅ DO: Define validation schemas
import { z } from "zod";

// User creation
const UserSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required"),
});

// Link creation
const LinkSchema = z.object({
  originalUrl: z
    .string()
    .url("Must be valid HTTP(S) URL")
    .refine(
      (url) => url.startsWith("http://") || url.startsWith("https://"),
      "Only HTTP(S) URLs are allowed"
    ),
  description: z.string().max(500).optional(),
  expiresIn: z.number().min(1).optional(), // Days until expiration
});

// Query filters
const LinkFilterSchema = z.object({
  status: z.enum(["active", "archived", "expired"]).optional(),
  sortBy: z.enum(["created", "clicks"]).default("created"),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

// ✅ DO: Use validation in handlers
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = LinkSchema.parse(body);
    // Process validated data
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            details: error.errors.map((e) => ({
              field: e.path.join("."),
              message: e.message,
            })),
          },
        },
        { status: 422 }
      );
    }
    throw error;
  }
}
```

## Error Codes

Define standard error codes for the API:

```typescript
// ✅ DO: Use consistent error codes
export const ErrorCodes = {
  // Authentication
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  
  // Validation
  VALIDATION_ERROR: "VALIDATION_ERROR",
  MISSING_REQUIRED_FIELD: "MISSING_REQUIRED_FIELD",
  INVALID_FORMAT: "INVALID_FORMAT",
  
  // Resources
  NOT_FOUND: "NOT_FOUND",
  ALREADY_EXISTS: "ALREADY_EXISTS",
  CONFLICT: "CONFLICT",
  
  // Operations
  OPERATION_FAILED: "OPERATION_FAILED",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
  
  // Server
  INTERNAL_ERROR: "INTERNAL_ERROR",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
```

## Pagination

Implement consistent pagination:

```typescript
// ✅ DO: Include pagination metadata
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export async function getPaginatedLinks(
  userId: string,
  page: number = 1,
  limit: number = 20
): Promise<PaginatedResponse<Link>> {
  const skip = (page - 1) * limit;

  const links = await db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt))
    .limit(limit)
    .offset(skip);

  const countResult = await db
    .select({ count: count() })
    .from(linksTable)
    .where(eq(linksTable.userId, userId));

  const total = countResult[0].count;
  const pages = Math.ceil(total / limit);

  return {
    data: links,
    pagination: {
      page,
      limit,
      total,
      pages,
      hasNextPage: page < pages,
      hasPrevPage: page > 1,
    },
  };
}
```

## Rate Limiting

Consider implementing rate limiting for API endpoints:

```typescript
// ✅ DO: Consider rate limiting for expensive operations
export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: { message: "Unauthorized" } },
      { status: 401 }
    );
  }

  // Check rate limit (example using in-memory store)
  const key = `create_link:${userId}`;
  const count = await incrementRateLimit(key, 60); // 60 second window

  if (count > 50) {
    // 50 links per minute
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests",
        },
      },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  // Process request
}
```

## API Documentation

Document all endpoints clearly:

```typescript
/**
 * GET /api/links
 * 
 * Retrieve all links for the authenticated user
 *
 * Query Parameters:
 * - page: number (default: 1) - Results page
 * - limit: number (default: 20) - Results per page (max: 100)
 * - status: string (optional) - Filter by status: active, archived, expired
 *
 * Response:
 * - 200: List of links with pagination metadata
 * - 401: Unauthorized (missing/invalid auth)
 * - 500: Internal server error
 *
 * Example:
 * GET /api/links?page=1&limit=20&status=active
 */
export async function GET(request: NextRequest) {
  // Implementation
}
```

