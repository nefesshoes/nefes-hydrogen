---
title: Tech Stack & Commands
---

# Tech Stack

## Core Framework
- **Shopify Hydrogen** (v2025.7.0) - Shopify's React framework for headless storefronts
- **React Router 7** (v7.9.4) - Routing, SSR, and data loading
- **React 19** - UI library
- **TypeScript** - Type safety (strict mode disabled)
- **Vite** - Build tool and dev server

## Styling & UI
- **Tailwind CSS v4** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **class-variance-authority (cva)** - Component variant management
- **Framer Motion** - Animations
- **Swiper** - Carousels and sliders

## Code Quality
- **Biome** - Linting and formatting (replaces ESLint/Prettier)
- **GraphQL Code Generator** - Type-safe GraphQL queries
- **Playwright** - E2E testing

## Weaverse Integration
- **@weaverse/hydrogen** - Visual page builder SDK
- Sections are registered in `app/weaverse/components.ts`
- Theme settings managed via Weaverse Studio

# Common Commands

```bash
# Development
npm run dev              # Start dev server on port 3456
npm run dev:ca           # Dev with customer account push

# Code Quality
npm run biome:fix        # Auto-fix linting/formatting issues
npm run typecheck        # Run TypeScript checks
npm run format           # Format code with Biome

# Build & Deploy
npm run build            # Production build with codegen
npm run preview          # Preview production build
npm run start            # Start production server

# GraphQL
npm run codegen          # Generate GraphQL types

# Testing
npm run e2e              # Run Playwright tests
npm run e2e:ui           # Run tests with UI

# Utilities
npm run clean            # Remove build artifacts and dependencies
npm run routes-check     # Validate route configuration
```

# Development URLs

- Local dev: http://localhost:3456
- GraphiQL: http://localhost:3456/graphiql
- Network inspector: http://localhost:3456/debug-network

# Build Configuration

- **Vite config**: `vite.config.ts` - Bundler settings, plugins
- **React Router config**: `react-router.config.ts` - SSR and routing
- **TypeScript config**: `tsconfig.json` - Compiler options with path aliases (`~/*` → `app/*`)
- **Biome config**: `biome.json` - Linting/formatting rules
