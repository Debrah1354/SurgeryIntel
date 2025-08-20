# SurgeryDB AI - Operating Room Management System

## Overview

SurgeryDB AI is an intelligent operating room management system that combines AI-powered scheduling, real-time monitoring, and blockchain-based audit logging for surgical case management. The application provides a comprehensive platform for scheduling surgical procedures, monitoring OR status, and maintaining an immutable record of all system activities through a mock blockchain implementation.

The system is designed to optimize surgical scheduling using AI reasoning, provide real-time dashboard views of operating room utilization, and offer natural language querying capabilities for administrative tasks. All state changes are logged to a blockchain-like ledger for audit trail purposes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend uses a React-based single-page application built with Vite as the build tool. The application follows a component-based architecture with:

- **Routing**: Uses Wouter for lightweight client-side routing with routes for dashboard, case scheduling, admin interface, and blockchain logs
- **State Management**: React Query (TanStack Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui styling for consistent, accessible components
- **Styling**: Tailwind CSS with CSS variables for theming and a clinical color palette (primary blue #2563eb, background #f8fafc)
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
The backend uses Express.js with TypeScript in a Node.js environment:

- **API Structure**: RESTful API design with route handlers in `/server/routes.ts`
- **Data Layer**: In-memory storage implementation (`MemStorage`) simulating database operations
- **Middleware**: Express middleware for logging, JSON parsing, and error handling
- **Development Server**: Vite integration for hot module replacement during development

### Data Storage
The application uses an in-memory storage system that simulates a database with the following entities:

- **Surgeons**: Medical professionals with specialties and contact information
- **Operating Rooms**: Physical spaces with equipment and status tracking
- **Surgical Cases**: Patient procedures with scheduling, surgeon assignment, and AI reasoning
- **Blockchain Logs**: Immutable audit trail of all system changes

Data schemas are defined using Drizzle ORM with PostgreSQL dialect for future database integration, with Zod for runtime validation.

### AI Integration
Mock AI services simulate intelligent features:

- **Scheduling AI**: Assigns operating rooms and time slots based on procedure requirements, urgency levels, and resource availability
- **Natural Language Processing**: Processes admin queries and converts them to structured data queries
- **Explainable AI**: Provides reasoning for all AI-made decisions with tooltips and explanations

The system is prepared for real Groq API integration for production NLP capabilities.

### Blockchain Implementation
A mock blockchain system provides immutable audit logging:

- **Transaction Logging**: All CRUD operations generate blockchain transactions
- **Hash Chain**: Each transaction is cryptographically hashed and linked to previous transactions
- **Block Structure**: Transactions are grouped into blocks with timestamps and sequential numbering
- **Audit Trail**: Complete history of all system changes with cryptographic verification

### Real-time Features
The application architecture supports real-time updates through:

- **Polling**: React Query automatically refetches data at intervals
- **Optimistic Updates**: Immediate UI feedback with server reconciliation
- **Live Dashboard**: Real-time OR status and case scheduling updates

The system is designed to integrate with Supabase Realtime for production WebSocket-based real-time functionality.

### Security Considerations
Security features include:

- **Input Validation**: Zod schemas validate all data inputs
- **Type Safety**: Full TypeScript implementation prevents runtime type errors
- **Sanitization**: Express middleware sanitizes request data
- **Audit Logging**: Complete audit trail through blockchain logging

## External Dependencies

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI components
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library based on Radix UI

### Data Management
- **React Query**: Server state management and caching
- **React Hook Form**: Form handling with validation
- **Zod**: Schema validation for runtime type safety
- **Drizzle ORM**: Database ORM configured for PostgreSQL

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the application
- **ESLint**: Code linting and formatting
- **PostCSS**: CSS processing and optimization

### Future Integrations
The codebase is prepared for:

- **Supabase**: PostgreSQL database with real-time subscriptions
- **Groq API**: Production AI/NLP capabilities
- **Neon Database**: Serverless PostgreSQL hosting
- **Authentication Systems**: User management and role-based access control

The architecture supports easy migration from the current mock implementations to production services while maintaining the same interface contracts.