---
title: Project Structure & Conventions
---

# Project Organization

```
app/
├── .server/           # Server-only utilities (context, redirects, SEO)
├── components/        # Reusable UI components
├── sections/          # Weaverse sections (page builder components)
├── routes/            # React Router routes with ($locale) prefix
├── graphql/           # GraphQL queries and fragments
├── hooks/             # Custom React hooks
├── styles/            # Global CSS (Tailwind imports)
├── types/             # TypeScript type definitions
├── utils/             # Helper functions and utilities
└── weaverse/          # Weaverse configuration and setup
```

# Key Conventions

## Routing
- All routes use locale prefix: `routes/($locale)._index.tsx`
- Route files follow React Router 7 conventions
- Data loading via `loader` functions with parallel fetching

## Components

### Standard Components (`app/components/`)
- Reusable UI primitives (Button, Heading, Link, etc.)
- Use `cva` for variant management
- Tailwind CSS for styling with CSS variables for theming
- TypeScript interfaces for props

### Weaverse Sections (`app/sections/`)
- **Must** accept `ref` prop and extend `HydrogenComponentProps`
- Export a `schema` object for Weaverse Studio configuration
- Can export a `loader` function for server-side data fetching
- Registered in `app/weaverse/components.ts`

Example section structure:
```tsx
interface MySection extends HydrogenComponentProps {
  ref: React.Ref<HTMLElement>;
  // ... other props
}

export default function MySection(props: MySection) {
  const { ref, ...rest } = props;
  return <section ref={ref} {...rest}>...</section>;
}

export const schema = createSchema({
  type: 'my-section',
  title: 'My Section',
  settings: [...],
});

export const loader = async ({ weaverse, data }) => {
  // Optional server-side data fetching
};
```

## Styling Patterns
- Tailwind utility classes with v4 syntax
- CSS variables for theme colors: `text-(--btn-primary-text)`
- `cn()` utility for conditional class merging
- Component variants via `cva`
- Responsive design: mobile-first approach

## Data Fetching
- Parallel loading with `Promise.all()` in route loaders
- Weaverse data: `weaverse.loadPage()` or `weaverse.loadThemeSettings()`
- Shopify data: `storefront.query()` with GraphQL
- GraphQL fragments in `app/graphql/fragments.ts`
- Generated types from `codegen.ts`

## Code Style (Biome)
- Double quotes for strings
- Semicolons required
- Trailing commas everywhere
- 2-space indentation (implicit)
- No magic numbers warnings disabled
- Explicit `any` allowed

## Path Aliases
- `~/` maps to `app/` directory
- Use for all internal imports: `import { Button } from '~/components/button'`

## Weaverse Integration
- Theme settings accessed via `useThemeSettings()` hook
- Page content rendered with `<WeaverseContent />` component
- Root App wrapped with `withWeaverse()` HOC
- Components registered in `app/weaverse/components.ts`

## File Naming
- kebab-case for files: `hero-image.tsx`, `product-card.tsx`
- PascalCase for component names
- No strict naming convention enforcement (disabled in Biome)
