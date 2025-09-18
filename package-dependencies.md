# Package Dependencies for AI Features

Add these dependencies to your `package.json` to support the AI features:

## Required Dependencies

```json
{
  "dependencies": {
    "@types/react": "^18.2.0",
    "@types/node": "^20.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "next": "^14.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "lucide-react": "^0.294.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0"
  }
}
```

## Installation Commands

```bash
# Install required dependencies
npm install lucide-react

# Or with yarn
yarn add lucide-react

# Or with pnpm
pnpm add lucide-react
```

## Notes

- **lucide-react**: Used for icons throughout the AI components
- **No additional HTTP client needed**: Uses native `fetch` API for DeepSeek integration
- **TypeScript**: All components are fully typed
- **Tailwind CSS**: Required for styling (should already be in TripLink)
- **React 18+**: Uses modern React features like hooks and concurrent features

## Optional Enhancements

For enhanced functionality, consider adding:

```bash
# For better date handling
npm install date-fns

# For state management (if not already using)
npm install zustand

# For better error handling
npm install react-error-boundary

# For animations
npm install framer-motion
```

## Peer Dependencies

Ensure these are already installed (should be part of existing TripLink setup):

- React 18+
- Next.js 14+
- TypeScript 5+
- Tailwind CSS 3+