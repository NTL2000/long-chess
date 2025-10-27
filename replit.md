# Chess Game Application

## Overview

This is a full-stack chess game application featuring an AI opponent powered by the Minimax algorithm with Alpha-Beta pruning. The application allows users to play chess against an AI with configurable difficulty levels (easy, medium, hard). The frontend is built with React and Three.js for rendering, while the backend uses Express with a PostgreSQL database managed through Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type safety and component-based UI
- Vite as the build tool for fast development and optimized production builds
- Tailwind CSS for utility-first styling with a custom design system
- Radix UI components for accessible, unstyled UI primitives

**State Management**
- Zustand for lightweight state management with two primary stores:
  - `useChess`: Manages chess game state including board position, move history, game status (check/checkmate/stalemate), AI difficulty, and player turns
  - `useGame`: Manages overall game phases (ready, playing, ended)
  - `useAudio`: Controls sound effects and background music with mute functionality

**3D Rendering**
- React Three Fiber (@react-three/fiber) for declarative 3D scene management
- @react-three/drei for useful helpers and abstractions
- @react-three/postprocessing for visual effects
- GLSL shader support via vite-plugin-glsl for custom graphics

**Chess Logic & AI**
- Pure TypeScript implementation of chess rules in `ChessLogic` class
- Minimax algorithm with Alpha-Beta pruning in `ChessAI` class
- Position evaluation using piece values and positional tables
- Configurable search depth based on difficulty level

**Component Structure**
- `ChessBoard`: Main interactive chess board with drag-and-drop piece movement
- `GameControls`: UI for difficulty selection, game status display, and reset functionality
- `MoveHistory`: Displays move notation in traditional chess format
- Modular UI components from shadcn/ui library built on Radix UI primitives

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for type-safe server code
- ESM modules throughout the application
- Custom error handling middleware
- Request logging middleware for API endpoints

**Development Setup**
- Vite middleware integration in development mode for HMR (Hot Module Replacement)
- Single-server setup handling both API routes and static file serving
- Development and production build configurations via npm scripts

**Data Layer Pattern**
- Storage interface (`IStorage`) defining CRUD operations
- In-memory implementation (`MemStorage`) for development/testing
- Design allows easy swapping to database-backed storage without changing application code
- Current implementation includes user management methods (getUser, getUserByUsername, createUser)

**Route Architecture**
- Centralized route registration in `registerRoutes` function
- API routes prefixed with `/api`
- HTTP server creation coupled with route registration for extensibility

### Database & Schema Management

**ORM & Database**
- Drizzle ORM configured for PostgreSQL dialect
- Neon Database serverless driver (@neondatabase/serverless) for database connections
- Database URL configuration via environment variables
- Migration files stored in `/migrations` directory

**Schema Definition**
- Schema defined in `shared/schema.ts` for code sharing between client and server
- Zod integration for runtime validation via drizzle-zod
- Type inference for TypeScript type safety
- Current schema includes users table with username/password authentication fields

**Database Configuration**
- Connection pooling handled by Neon serverless driver
- Schema push capability via `npm run db:push` for development
- Drizzle Kit configuration in `drizzle.config.ts`

### Code Organization

**Monorepo Structure**
- `/client`: Frontend React application with all UI components and logic
- `/server`: Backend Express application with routes and middleware
- `/shared`: Shared TypeScript code (schemas, types) used by both client and server
- Path aliases configured (@/ for client/src, @shared for shared code)

**TypeScript Configuration**
- Strict mode enabled for maximum type safety
- ESNext modules with bundler resolution
- Shared tsconfig.json for consistent compilation across all code
- Build info file for incremental compilation performance

## External Dependencies

**Database Services**
- Neon Database (PostgreSQL-compatible serverless database)
- Connection managed via DATABASE_URL environment variable
- Requires database provisioning before application startup

**UI Component Libraries**
- Radix UI: Comprehensive set of accessible, unstyled React components for dialogs, dropdowns, tooltips, and other interactive elements
- Tailwind CSS: Utility-first CSS framework with custom theme configuration
- Fontsource Inter: Self-hosted Inter font family

**React Ecosystem**
- TanStack Query (@tanstack/react-query): Server state management and data fetching
- React Three ecosystem: 3D rendering capabilities
- cmdk: Command palette component
- react-day-picker: Calendar/date picker functionality

**Build & Development Tools**
- esbuild: Fast JavaScript bundler for server code
- tsx: TypeScript execution for development server
- Vite plugins: React plugin, GLSL shader support, runtime error overlay for Replit environment
- PostCSS with Autoprefixer for CSS processing

**Authentication & Session Management**
- connect-pg-simple: PostgreSQL session store for Express sessions
- Configured for potential user authentication features

**Validation & Type Safety**
- Zod: Runtime type validation integrated with Drizzle schemas
- TypeScript for compile-time type checking
- Drizzle Zod for automatic schema-to-validator conversion