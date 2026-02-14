# Matchbook - AI-Powered Expense Reconciliation

A desktop-first fintech SaaS webapp for AI-powered expense reconciliation built with Next.js, TypeScript, and TailwindCSS.

## Features

- **Dashboard**: Overview with KPI cards, connected accounts, and recent activity
- **Review Queue**: AI-suggested transactions with confidence scores, bulk actions, and detailed review drawer
- **Transactions**: Full transaction list with advanced filtering and search
- **Receipts**: Receipt inbox with auto-matching suggestions
- **Exports**: Export transactions to CSV, QuickBooks, or PDF
- **Settings**: Manage accounts, preferences, and categorization rules

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **UI Components**: Custom shadcn/ui-inspired components
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod
- **Tables**: TanStack Table
- **Storage**: localStorage (mock data persistence)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

The app will automatically initialize with mock data on first load. All changes are persisted to localStorage.

## Project Structure

```
app/
  (dashboard)/          # Dashboard layout wrapper
    page.tsx            # Dashboard page
  review-queue/         # Review queue page
  transactions/         # Transactions page
  receipts/             # Receipts page
  exports/              # Exports page
  settings/             # Settings page
  reports/              # Reports placeholder

components/
  ui/                   # Reusable UI components
  layout/               # Layout components (sidebar, topbar)
  transactions/         # Transaction-specific components
  modals/               # Complex modals (split, upload, etc.)

lib/
  mock-data.ts          # Mock data generators
  storage.ts            # localStorage helpers
  utils.ts              # Utility functions
  init-data.ts          # Data initialization

types/
  index.ts              # TypeScript type definitions
```

## Key Features

### AI-Powered Categorization
- Automatic category suggestions with confidence scores
- Learning system that remembers user corrections
- Rule-based categorization engine

### Bulk Operations
- Select multiple transactions
- Bulk approve, categorize, or flag
- Efficient batch processing

### Receipt Matching
- Upload receipts via drag-and-drop or paste text
- AI-powered match suggestions
- Manual matching interface

### Export Functionality
- Export to CSV with full transaction data
- Date range filtering
- Category summaries

### Rules Engine
- Create custom categorization rules
- IF-THEN logic for automatic categorization
- Vendor, amount, and date-based conditions

## Mock Data

The app includes realistic mock data:
- 60+ transactions across multiple vendors
- 15+ receipts with match suggestions
- 3 connected accounts
- 10+ expense categories

## Notes

- All data is stored in localStorage (no backend required)
- Mock data is generated on first load
- The app is fully functional end-to-end without a backend
- Designed for desktop-first but responsive for smaller screens
