# shadCN/UI Requirements

## Core Requirement

**ALL UI elements in this application MUST use shadCN/UI components. DO NOT create any custom components.**

## Guidelines

### ✅ DO: Use shadCN/UI Components
- All interactive and presentational UI elements must come from the shadCN/UI library
- Leverage existing shadCN components: `Button`, `Input`, `Card`, `Dialog`, `Select`, `Checkbox`, `Radio`, `Form`, `Tabs`, etc.
- Install additional shadCN components as needed using `npx shadcn-ui@latest add <component-name>`

```typescript
// ✅ DO: Use shadCN components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export function LinkForm() {
  return (
    <Card>
      <Input placeholder="Enter URL" />
      <Button>Shorten Link</Button>
    </Card>
  );
}
```

### ❌ DON'T: Create Custom UI Components
- Do NOT build custom Button, Input, Card, or any UI elements from scratch
- Do NOT create wrapper components that duplicate shadCN functionality
- Do NOT style HTML elements directly for UI purposes

```typescript
// ❌ DON'T: Custom components
function MyCustomButton() {
  return <button className="bg-blue-500 text-white">Click me</button>;
}

// ❌ DON'T: Wrapper duplicating shadCN
function CustomInput(props) {
  return <input className="border rounded-md" {...props} />;
}
```

## Best Practices

- **Customization**: Extend shadCN components using Tailwind CSS classes and the `cn()` utility
- **Composition**: Combine shadCN components to create complex UI patterns, don't build custom ones
- **Props**: Use shadCN component props for styling variants, not custom prop systems

```typescript
// ✅ DO: Compose shadCN components with Tailwind
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function LinkSubmitButton({
  isLoading,
  className,
}: {
  isLoading: boolean;
  className?: string;
}) {
  return (
    <Button
      disabled={isLoading}
      className={cn("w-full", className)}
    >
      {isLoading ? "Processing..." : "Shorten Link"}
    </Button>
  );
}
```

## Why This Matters

- **Consistency**: All UI across the application follows the same design system
- **Accessibility**: shadCN components include built-in accessibility (ARIA attributes, keyboard navigation)
- **Maintainability**: Using a standardized library reduces technical debt and makes onboarding easier
- **Speed**: shadCN components are battle-tested and performant

---

**Reference**: [shadCN/UI Documentation](https://ui.shadcn.com)
