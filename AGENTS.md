# Viewport OS Agent Guide

## Monorepo map

```text
viewport-os/
  apps/
    web/               Only deployable; routes in src/routes and screens in src/features
  packages/
    ui/                shadcn components, theme.css, motion presets
    core/              settings, session, app registry, window manager; no React components
    app-sdk/           contracts and interfaces for apps
    config/            shared TypeScript and lint configuration
  programs/            one package per app, created only when that app is built
```

## Dependency boundaries

- `web` may import any workspace package.
- `programs/*` may import only `ui` and `app-sdk`, never another program.
- `app-sdk` contains types and interfaces only.
- `core` and any future `fs` package contain no React components.
- Every package exposes public API through its `index.ts`; never deep-import from packages.
- Each app registers one manifest. Adding an app must never require editing the dock.

## Code conventions

- Layer business logic as: class API with private validators, then Zustand store, then hooks.
- One hook per session action: `useUnlock`, `useLock`, and `useCompleteSetup`.
- Use optimistic store updates with an operation-specific loading state and rollback on failure.
- Add JSDoc to every public method.
- Use strict TypeScript and never use `any`.
- Routes own navigation. Apps open as windows, not routes.

## Visual conventions

- Glass surfaces use `bg-background/60`, `backdrop-blur-xl`, and `border-border`.
- Motion lasts 150–400 ms, uses soft springs, and respects `prefers-reduced-motion`.
- Support light and dark themes.
- Use theme tokens such as `bg-primary` and `text-muted-foreground`. Never use palette utilities such as `bg-blue-500`.
- Add any new required color token to `packages/ui/src/styles/globals.css` and map it in `@theme`.

## Workspace commands

Run commands from the repository root with pnpm:

- Install: `pnpm install`
- Develop: `pnpm dev`
- Typecheck: `pnpm typecheck`
- Test: `pnpm test`
- Build: `pnpm build`
- Lint: `pnpm lint`

## Required build workflow

Complete one build step at a time. After each step, run its focused verification plus the required typecheck/build, report the result, and only then begin the next step.

1. Workspace, theme tokens, and this guide.
2. Boot screen and flow.
3. Setup and lock screen, including persistent profile and password validation.
4. Waking screen and desktop.
