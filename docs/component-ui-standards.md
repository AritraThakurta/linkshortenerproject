# Component & UI Standards

## Overview
This project uses **shadcn/ui** components, **Tailwind CSS 4**, and **Radix UI**. All UI components must follow consistency standards for accessibility, reusability, and maintainability.

## Component Structure

### Directory Organization
```
components/
├── ui/                    # Base UI components (from shadcn)
│   ├── button.tsx
│   ├── input.tsx
│   └── card.tsx
├── features/              # Feature-specific components
│   ├── LinkCard.tsx
│   ├── LinkForm.tsx
│   └── LinkStats.tsx
└── layout/                # Layout components
    ├── Header.tsx
    ├── Footer.tsx
    └── Navigation.tsx
```

### File Naming
- Use **PascalCase** for component files: `LinkCard.tsx`, `UserProfile.tsx`
- Use **camelCase** for utility/helper files: `utils.ts`, `constants.ts`
- One main component per file (multiple helper components OK)

```typescript
// ✅ DO: Component file naming
// components/LinkCard.tsx
export function LinkCard({ link }: { link: Link }) { }

// components/features/LinkForm.tsx
export function LinkForm({ onSubmit }: LinkFormProps) { }

// ✅ DO: Export type alongside component
export interface LinkCardProps {
  link: Link;
  onDelete?: (id: string) => Promise<void>;
}

export function LinkCard({ link, onDelete }: LinkCardProps) { }
```

## Component Props

### Props Interface Definition

```typescript
// ✅ DO: Define props interfaces with clear types
import type { ReactNode } from "react";

export interface CardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  variant?: "default" | "outlined" | "elevated";
  onClick?: () => void;
}

export function Card({
  title,
  description,
  children,
  className,
  variant = "default",
  onClick,
}: CardProps) {
  return (
    <div className={cn("rounded-lg", className)}>
      {children}
    </div>
  );
}
```

### Props Best Practices

```typescript
// ✅ DO: Keep props focused and minimal
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}

// ❌ DON'T: Pass HTML attributes directly
interface BadButtonProps {
  ...htmlProps // Too broad, unclear what's supported
}

// ✅ DO: Type HTML event handlers properly
export function Input({
  onClick,
  onChange,
}: {
  onClick?: (e: React.MouseEvent<HTMLInputElement>) => void;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) { }

// ✅ DO: Use composition for complex variants
interface BaseButtonProps {
  children: ReactNode;
  disabled?: boolean;
}

interface PrimaryButtonProps extends BaseButtonProps {
  onClick: () => void;
}

export function PrimaryButton({ children, onClick, disabled }: PrimaryButtonProps) {
  return (
    <button
      className="bg-blue-600 hover:bg-blue-700"
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
```

## Styling with Tailwind

### Class Utility Function

Use the `cn()` utility from `lib/utils.ts` for conditional classes:

```typescript
// ✅ DO: Use cn() for conditional Tailwind classes
import { cn } from "@/lib/utils";

export function Button({
  variant = "default",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        // Base styles
        "font-medium rounded-lg transition-colors inline-flex items-center justify-center",
        // Size variants
        size === "sm" && "px-3 py-1.5 text-sm",
        size === "md" && "px-4 py-2 text-base",
        size === "lg" && "px-6 py-3 text-lg",
        // Color variants
        variant === "primary" && "bg-blue-600 text-white hover:bg-blue-700",
        variant === "secondary" && "bg-gray-200 text-gray-900 hover:bg-gray-300",
        variant === "ghost" && "hover:bg-gray-100 text-gray-900",
        // Custom class override
        className
      )}
      {...props}
    />
  );
}
```

### Class Variance Authority (CVA)

Use CVA for complex component variants:

```typescript
// ✅ DO: Use CVA for structured variants
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  // Base classes
  "font-medium rounded-lg transition-colors inline-flex items-center justify-center",
  {
    variants: {
      variant: {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300",
        ghost: "hover:bg-gray-100 text-gray-900",
      },
      size: {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-base",
        lg: "px-6 py-3 text-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

interface ButtonProps extends VariantProps<typeof buttonVariants> {
  children: React.ReactNode;
}

export function Button({ variant, size, children }: ButtonProps) {
  return (
    <button className={buttonVariants({ variant, size })}>
      {children}
    </button>
  );
}
```

### Tailwind Best Practices

```typescript
// ✅ DO: Use Tailwind utilities for consistency
export function Card() {
  return (
    <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      {/* Content */}
    </div>
  );
}

// ❌ DON'T: Mix inline styles with Tailwind
export function BadCard() {
  return (
    <div className="p-6" style={{ backgroundColor: "#fff", borderRadius: "8px" }}>
      {/* Content */}
    </div>
  );
}

// ✅ DO: Extract complex Tailwind classes
const cardClasses = "p-6 bg-white rounded-lg border border-gray-200 shadow-sm";

export function Card() {
  return <div className={cardClasses}>{/* Content */}</div>;
}

// ✅ DO: Use responsive classes
export function ResponsiveGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Items */}
    </div>
  );
}
```

## shadcn/ui Components

The project uses shadcn/ui for consistent, accessible components.

```typescript
// ✅ DO: Use shadcn/ui components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export function LinkForm() {
  return (
    <Card>
      <Input placeholder="Enter URL" />
      <Button>Create Link</Button>
    </Card>
  );
}
```

## Accessibility

### ARIA Attributes

```typescript
// ✅ DO: Include proper ARIA attributes
export function LinkActions({ link }: { link: Link }) {
  return (
    <div>
      <button
        aria-label="Delete link"
        aria-description="Remove this link from your account"
        onClick={() => deleteLink(link.id)}
      >
        Delete
      </button>
    </div>
  );
}

// ✅ DO: Use semantic HTML
export function CardWithHeading() {
  return (
    <article className="p-6 border rounded-lg">
      <h2 className="text-xl font-bold mb-2">Title</h2>
      <p>Description</p>
    </article>
  );
}
```

### Focus Management

```typescript
// ✅ DO: Manage focus properly
export function Modal({ onClose }: { onClose: () => void }) {
  const dialogRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      tabIndex={-1}
    >
      {/* Dialog content */}
    </div>
  );
}
```

## Component Composition

### Passing HTML Props with Spread Operator

```typescript
// ✅ DO: Properly type and spread HTML attributes
import React from "react";

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  isLoading?: boolean;
}

export function Button({
  variant = "primary",
  isLoading,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded-lg font-medium",
        variant === "primary" && "bg-blue-600 text-white",
        className
      )}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? "Loading..." : children}
    </button>
  );
}

// Usage
<Button variant="primary" onClick={() => {}} />
```

### Compound Components

```typescript
// ✅ DO: Use compound components for complex UIs
interface FormProps {
  children: React.ReactNode;
  onSubmit: (data: FormData) => void;
}

export function Form({ children, onSubmit }: FormProps) {
  const [data, setData] = React.useState({});

  return (
    <form onSubmit={() => onSubmit(data)}>
      {children}
    </form>
  );
}

export function FormField({
  label,
  name,
}: {
  label: string;
  name: string;
}) {
  return (
    <div className="mb-4">
      <label className="block font-medium mb-2">{label}</label>
      <input name={name} className="border rounded-lg px-3 py-2" />
    </div>
  );
}

// Usage
<Form onSubmit={handleSubmit}>
  <FormField label="Email" name="email" />
  <FormField label="Password" name="password" />
</Form>
```

## State Management in Components

### Local State with React Hooks

```typescript
// ✅ DO: Use useState for local component state
export function LinkForm() {
  const [url, setUrl] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await createLink(url);
      setUrl(""); // Reset form
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={url} onChange={(e) => setUrl(e.target.value)} />
      {error && <div className="text-red-600">{error}</div>}
      <button disabled={isSubmitting}>
        {isSubmitting ? "Creating..." : "Create"}
      </button>
    </form>
  );
}
```

### Lifting State Up

```typescript
// ✅ DO: Lift state when needed by multiple children
export function LinksList() {
  const [selectedLinkId, setSelectedLinkId] = React.useState<number | null>(
    null
  );

  return (
    <div>
      <LinkGrid
        selectedId={selectedLinkId}
        onSelect={setSelectedLinkId}
      />
      {selectedLinkId && (
        <LinkDetails linkId={selectedLinkId} />
      )}
    </div>
  );
}
```

## Performance Optimization

### Memoization

```typescript
// ✅ DO: Use React.memo for expensive renders
interface LinkItemProps {
  link: Link;
  onDelete: (id: string) => void;
}

export const LinkItem = React.memo(function LinkItem({
  link,
  onDelete,
}: LinkItemProps) {
  return (
    <div className="p-4 border rounded">
      {link.shortCode}
      <button onClick={() => onDelete(link.id)}>Delete</button>
    </div>
  );
});

// ✅ DO: Use useCallback for stable callbacks
export function LinkList({ links }: { links: Link[] }) {
  const handleDelete = React.useCallback((id: string) => {
    deleteLink(id);
  }, []);

  return (
    <div>
      {links.map((link) => (
        <LinkItem key={link.id} link={link} onDelete={handleDelete} />
      ))}
    </div>
  );
}
```

### Lazy Loading

```typescript
// ✅ DO: Lazy load heavy components
const LinkAnalytics = React.lazy(() =>
  import("./LinkAnalytics").then((mod) => ({ default: mod.LinkAnalytics }))
);

export function LinkDetail() {
  return (
    <div>
      <React.Suspense fallback={<div>Loading analytics...</div>}>
        <LinkAnalytics />
      </React.Suspense>
    </div>
  );
}
```

