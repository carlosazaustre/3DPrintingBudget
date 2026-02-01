# AGENTS.md

This file provides guidance for AI agents (Claude Code, etc.) when working with code in this repository.

## Application Overview

**3D Printing Budget** is a React + TypeScript + Vite application for managing 3D printing costs, inventory, and sales. It uses localStorage for persistence (no backend) and React Compiler for optimization.

## Development Commands

```bash
# Development server with HMR
npm run dev

# Production build (TypeScript check + Vite build)
npm run build

# Lint all files
npm run lint

# Preview production build
npm run preview
```

## Architecture

### Data Flow Pattern

The application uses a **custom hooks + localStorage** pattern for state management:

1. **Custom Hooks** (`src/hooks/`): Each entity has its own hook
   - `useFilaments()` - Manages filament inventory
   - `usePrints()` - Manages print records
   - `useSales()` - Manages sales records
   - `useLocalStorage()` - Generic localStorage persistence hook

2. **localStorage Keys** (defined in `src/utils/constants.ts`):
   - `3dprinting_filaments`
   - `3dprinting_prints`
   - `3dprinting_sales`
   - `3dprinting_settings`

3. **No global state**: Each hook manages its own localStorage key independently with cross-tab synchronization via storage events

### Navigation System

The app uses **simple state-based navigation** (not React Router):
- Navigation state lives in `App.tsx` as `currentSection`
- Type: `'dashboard' | 'filaments' | 'prints' | 'sales' | 'calculator' | 'settings'`
- To pass data between sections: use `localStorage` with temporary keys (e.g., `CALCULATOR_TO_PRINT_DATA`)

### Component Structure

```
src/
├── components/
│   ├── calculator/        # Cost calculator (5 development phases)
│   │   ├── CostCalculator.tsx      # Main calculator component
│   │   ├── PriceSimulator.tsx      # Price scenario comparison
│   │   └── CostChart.tsx           # Cost distribution visualization
│   ├── dashboard/         # Analytics and overview
│   ├── filaments/         # Inventory management
│   ├── prints/            # Print records
│   │   ├── PrintList.tsx           # List + form container
│   │   └── PrintForm.tsx           # Form with initialData support
│   ├── sales/             # Sales records
│   └── settings/          # App configuration
├── hooks/                 # Custom hooks for data management
├── types/                 # TypeScript interfaces
└── utils/
    ├── calculations.ts    # Core business logic (costs, margins, ROI)
    ├── constants.ts       # App-wide constants and defaults
    └── formatters.ts      # Display formatting utilities
```

### Key Type Interfaces

All types in `src/types/index.ts`:
- `Filament`: Inventory items with `originalWeight` and `currentWeight` tracking
- `Print`: Print records linked to filaments via `filamentId`
- `Sale`: Sales linked to prints via `printId`
- `Settings`: Global configuration including `shippingRates[]`
- Form data types: `FilamentFormData`, `PrintFormData`, `SaleFormData` (Omit auto-calculated fields)

### Calculator Integration Pattern

The Cost Calculator (`src/components/calculator/CostCalculator.tsx`) implements a unique **calculator-to-form** integration:

1. **Navigation prop injection**: Calculator receives `onNavigateToPrints` from `App.tsx`
2. **Data transfer via localStorage**:
   - Key: `CALCULATOR_TO_PRINT_DATA`
   - Data shape matches `Partial<PrintFormData>`
3. **Auto-open form**: `PrintList.tsx` detects data in `useEffect` and opens form automatically
4. **Pre-filled form**: `PrintForm.tsx` accepts `initialData` prop to populate fields
5. **Cleanup**: Data is removed from localStorage after use

This pattern allows seamless workflow: Calculate → Save as Print → Auto-navigate → Form pre-filled.

### Calculation Utilities (`src/utils/calculations.ts`)

All cost calculations are pure functions:
- `calculateFilamentCost(weight, costPerGram)`
- `calculateElectricityCost(minutes, watts, rate)` - Note: time in **minutes**, not hours
- `calculateSuggestedPrice(cost, marginPercent)` - Applies margin percentage
- `calculateShippingCost(weight, shippingRates[])` - Returns first matching rate
- `calculateProfit()`, `calculateProfitMargin()`, `calculateROI()`
- `generatePriceScenarios()` - For price comparison tables

**Important**: Print time is stored in **minutes** (not hours) in the database to avoid floating-point precision issues.

### Settings and Configuration

Default settings in `src/utils/constants.ts`:
- `electricityRate`: €/kWh (default: 0.15)
- `printerPower`: Watts (default: 200)
- `defaultMargin`: Percentage (default: 30)
- `shippingRates`: Array of `{id, name, maxWeight, cost}`

Settings are editable via Settings component and used across calculations.

### Form Patterns

All form components follow this pattern:
1. Accept optional `initialData` prop for pre-filling
2. Use controlled inputs with state
3. Real-time validation with error states
4. Display calculated costs as user types
5. `onSubmit` and `onCancel` callbacks to parent

Example: `PrintForm` shows real-time filament cost and electricity cost as user fills the form.

## Development Patterns

### Adding New Calculations

1. Add pure function to `src/utils/calculations.ts`
2. Add tests inline as JSDoc examples
3. Use existing formatters from `src/utils/formatters.ts`
4. Ensure calculations use correct units (minutes for time, grams for weight)

### Adding New Storage Keys

1. Add key to `STORAGE_KEYS` in `src/utils/constants.ts`
2. Ensure key prefix is `3dprinting_`
3. Use `useLocalStorage` hook for persistence
4. Implement storage event listener for cross-tab sync

### Extending the Calculator

The calculator was built in 5 phases (see `CALCULADORA_PLAN.md`):
- Phase 1: Basic calculator with manual inputs
- Phase 2: Inventory integration with filament selection
- Phase 3: Sale simulation with profit analysis
- Phase 4: Advanced tools (price simulator, cost chart, export)
- Phase 5: Integration with print registration

Each phase adds incremental functionality without breaking previous phases.

### CSS Organization

- Component-specific CSS files alongside components
- Shared utilities in `App.css`
- Responsive breakpoints: 1024px, 768px, 480px
- Color palette and gradients use purple (`#667eea`, `#764ba2`) and status colors
- All interactive elements have hover states and transitions

## Data Validation

Validation limits in `src/utils/constants.ts` → `VALIDATION_LIMITS`:
- Enforce minimum/maximum for weights, costs, times, margins
- Used in form validation before submitting
- Prevents invalid data in localStorage

## Common Gotchas

1. **Print time units**: Always in minutes in storage, convert to hours only for display
2. **Cost per gram**: Auto-calculated when adding filament, not user-editable
3. **Weight tracking**: `currentWeight` decreases when prints are created, check with `hasEnoughFilament()`
4. **Navigation**: Pass callbacks from App.tsx, don't attempt client-side routing
5. **Temporary data transfer**: Use localStorage with cleanup, don't rely on React state across sections
6. **Storage events**: Already handled in useLocalStorage hook, no need to implement manually

## File Naming Conventions

- Components: PascalCase (e.g., `CostCalculator.tsx`)
- Utilities: camelCase (e.g., `calculations.ts`)
- Types: `index.ts` in types folder
- Hooks: prefix with `use` (e.g., `useFilaments.ts`)
- CSS: matches component name (e.g., `CostCalculator.css`)

---

## Agent Protocol

### File Management

- Keep files <~500 LOC; split/refactor as needed
- Use `trash` for file deletions (safer than `rm`)
- Don't delete/rename unexpected files; stop and ask first

### Git Workflow

- **Safe by default**: Use `git status/diff/log` freely
- **Commits**: Follow Conventional Commits format (`feat|fix|refactor|build|chore|docs|style|perf|test`)
- **No destructive ops** unless explicitly requested (`reset --hard`, `clean`, `restore`, force push)
- **No amend** unless asked
- Push only when user explicitly asks
- Branch changes require user consent
- Check `git status/diff` before making edits

### GitHub Integration

- Use `gh` CLI for PRs, issues, and CI
- Check CI status: `gh run list/view`
- Fix failing CI before handoff; rerun until green
- Given issue/PR URL: use `gh`, not web search
- Examples:
  - `gh issue view <url> --comments`
  - `gh pr view <url> --comments --files`
  - `gh run view --log-failed`

### Editor & Runtime

- Open files: `code <path>` for code/Markdown, `open <path>` otherwise
- Use npm for this project (no package manager swaps)
- Before handoff: run full gate (lint/typecheck/tests/build)

### Critical Thinking

- Fix root cause, not symptoms
- Unsure? Read more code; if still stuck, ask
- Conflicts: call out and pick safer path
- Add regression tests for bugs when appropriate
- Leave breadcrumb notes in thread

### Dependencies

- New deps: quick health check (recent releases/commits, adoption stats)
- Verify compatibility with React 19 and Vite 7

### Documentation

- Read README/docs before coding
- Update docs when behavior/API changes
- Keep notes in this file short and actionable
