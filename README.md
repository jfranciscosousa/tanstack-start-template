# tanstack-start-template

A modern full-stack React application template built with TanStack Start, featuring simple authentication functionality and a clean, responsive design.

## Features

- 🔐 **Simple Authentication System** - User registration, login, logout with session management
- 🛡️ **Route Protection** - Automatic redirects for protected and unprotected routes
- 🎨 **Modern UI** - Tailwind CSS + shadcn/Base UI components
- 🗄️ **Database Integration** - Drizzle ORM with PostgreSQL

## Technology Stack

- **Frontend**: React 19 + TypeScript + TanStack Router
- **Backend**: TanStack Start server functions
- **Database**: Drizzle ORM 0.45+ + PostgreSQL
- **Styling**: Tailwind CSS 4 + Base UI + shadcn components
- **Testing**: Vitest 4 + React Testing Library + Playwright
- **Build Tool**: Vite 7
- **Runtime**: Node.js 26, which runs the TypeScript scripts directly
- **Package Manager**: pnpm 12

## Quick Start

### Prerequisites

- Node.js and pnpm (run `mise install` to get the versions in `mise.toml`)
- PostgreSQL (for database)

pnpm links dependencies from its shared store. The install settings, such as the
one-day release age and `trustPolicy: no-downgrade`, are in `pnpm-workspace.yaml`.

`pnpm run ts-check` generates environment types, then runs `tsrs`.
TypeScript stays installed for editor support.

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd tanstack-start-template

# Install dependencies, then configure the app and databases
pnpm install --frozen-lockfile
pnpm run setup

# Start development server
pnpm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see your application.

## Available Scripts

### Development

```bash
pnpm run dev          # Start development server
pnpm run build        # Build for production
pnpm run start        # Start production server
pnpm run setup        # Initial project setup
```

For a worktree created by an editor or another tool, run `pnpm run worktree setup` from
inside that worktree. It provisions a separate database, port, environment, and
dependencies without creating another Git worktree. To create and provision one
from the main checkout, use `pnpm run worktree create <name>`.

### Testing

```bash
pnpm run test               # Run all tests (unit + e2e)
pnpm run test:vitest        # Run unit tests with Vitest
pnpm run test:vitest --watch  # Run unit tests in watch mode
pnpm run test:e2e           # Run e2e tests with Playwright
pnpm run test:e2e --ui      # Run e2e tests with Playwright UI
```

### Code Quality

```bash
pnpm run lint         # Run linter
pnpm run lint --fix   # Run linter with auto-fix
pnpm run format       # Format code
pnpm run format --check  # Check formatting without writing
pnpm run ts-check     # Run type checking
```

## Project Structure

```
src/
├── routes/        # File-based routing (protected, public, and root layouts)
├── components/    # Reusable UI components and their tests
├── server/
│   ├── db/        # Drizzle database client and schema
│   ├── services/  # Business logic layer
│   ├── handlers/  # Server function endpoints
│   └── __tests__/ # Server function tests
└── test/          # Test setup and utilities
scripts/           # Development, test, and build scripts (.ts files)
```

## Authentication Flow

1. **Registration**: Users can create accounts with email/password
2. **Login**: Session-based authentication with encrypted cookies
3. **Protection**: Unauthenticated users are redirected to login
4. **Persistence**: Sessions survive browser restarts

## Environment Variables

The setup script (`pnpm run setup`) will help you configure your environment automatically. It sets up two files, `.env` and `.env.test` that are used for development and testing environments.

It will also help you rename the app to suit your needs.

## Database

The application uses PostgreSQL with Drizzle ORM. The schema is defined in `src/server/db/schema.ts`. Use the `db` script to manage migrations:

```bash
pnpm run db generate    # Generate migration files from schema changes
pnpm run db migrate     # Apply pending migrations
pnpm run db studio      # Open Drizzle Studio database browser
pnpm run db:reset --force-reset <database-name> # Reset a local, non-production DB
# Remote DBs also require --allow-remote-reset and interactive verification
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Documentation

- [TanStack Start](https://tanstack.com/start)
- [TanStack Router](https://tanstack.com/router)
- [Base UI Components](https://base-ui.com/react/overview)
- [Drizzle ORM](https://orm.drizzle.team/docs/overview)

## License

This project is open source and available under the [MIT License](LICENSE).
