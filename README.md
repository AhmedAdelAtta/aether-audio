# AETHER Audio

### Sound, without limits.

![Version](https://img.shields.io/badge/version-2.0.0-black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

AETHER Audio is a fictional premium audio brand brought to life through a full-stack e-commerce platform combining immersive product storytelling, interactive 3D visualization, dynamic catalogue management and a dedicated administration dashboard.

The project demonstrates the development of a complete digital commerce experience, from brand identity and customer-facing interfaces to backend architecture, relational database design, content management and containerized deployment.

## Project Overview

AETHER was developed in two major phases.

## Project Status

AETHER Audio v2.0.0 is a completed full-stack portfolio project.

The storefront, administration dashboard, REST API and database
are available for local installation and evaluation.

Production Docker builds have been verified. Public full-stack
hosting is currently outside the project scope.

Follow the Getting Started instructions to run the complete
platform locally.

### Phase I — Storefront Experience

Development of a responsive, visually immersive e-commerce storefront featuring interactive product visualization, product configuration, comparison and a simulated shopping experience.

### Phase II — Full-Stack Platform

Transformation of the original frontend into a database-driven application with a REST API, administrator authentication, catalogue management, inventory tracking, media uploads and dynamic storefront content.

The storefront now consumes live catalogue and content data from the backend rather than relying on hardcoded product definitions.

## Features

### Customer Storefront

- Responsive, premium e-commerce interface
- Dynamic product catalogue
- Product search, filtering and sorting
- Interactive product galleries and image lightboxes
- Finish and material selection
- Variant-specific pricing and availability
- Product specifications and recommendations
- Side-by-side product comparison
- Differences-only comparison filtering
- URL-based product configurations
- Persistent shopping bag
- Server-side configuration and availability validation
- Simulated checkout and order confirmation

### Interactive 3D Studio

- Original headphone model created in Blender
- GLB-based model loading
- Real-time WebGL rendering
- Configurable product finishes and materials
- Smooth material and colour transitions
- Animated exploded product view
- Camera presets
- Interactive rotation and zoom
- Fullscreen visualization
- Dynamic configuration pricing
- Backend-managed 3D model assets
- Image fallback when 3D visualization is unavailable

### Product Storytelling

- Dynamic homepage content
- Scroll-based animations
- Interactive noise cancellation demonstration
- Responsive product storytelling sections
- Configurable featured products
- Original fictional brand identity
- AI-generated product photography
- Consistent visual design system

### Administration Dashboard

A dedicated administration application provides direct control over the storefront catalogue, inventory, media and content.

| Module        | Capabilities                                                         |
| ------------- | -------------------------------------------------------------------- |
| Overview      | Live catalogue, inventory, media and storefront readiness statistics |
| Products      | Create, edit, publish and archive products                           |
| Categories    | Manage product classifications                                       |
| Finishes      | Manage product colours and finish availability                       |
| Materials     | Manage configurable product materials                                |
| Inventory     | Manage variants, SKUs, pricing, specifications and stock             |
| Media Library | Upload, replace, organize and remove product images                  |
| 3D Assets     | Upload, version, activate and manage GLB models                      |
| Homepage      | Manage homepage content, imagery and flagship product                |
| Settings      | Manage brand information, footer content and SEO metadata            |

### Authentication and Security

- Administrator login and logout
- Database-backed session authentication
- HTTP-only session cookies
- Secure cookies in production
- Session expiration and revocation
- Scrypt password hashing
- CSRF protection
- Role-based permission enforcement
- Login attempt protection
- Request origin validation
- Input validation
- Security response headers
- Restricted media upload formats and sizes
- Separate local demo and production administrator provisioning

## Technology Stack

### Storefront

| Technology        | Purpose                           |
| ----------------- | --------------------------------- |
| React             | Component-based user interface    |
| TypeScript        | Type-safe application development |
| Vite              | Development and production builds |
| React Router      | Client-side navigation            |
| Zustand           | Persistent shopping bag state     |
| Three.js          | Real-time 3D rendering            |
| React Three Fiber | Declarative Three.js integration  |
| React Three Drei  | 3D utilities and controls         |
| GSAP              | Scroll-based animation            |
| Framer Motion     | Interface animation               |
| CSS Modules       | Component-scoped styling          |
| Blender           | Original 3D product modelling     |

### Administration Dashboard

| Technology     | Purpose                           |
| -------------- | --------------------------------- |
| React          | Administration interface          |
| TypeScript     | Type-safe application development |
| Vite           | Development and production builds |
| React Router   | Protected application navigation  |
| TanStack Query | Server-state management           |
| Tailwind CSS   | Utility-based styling             |
| shadcn/ui      | Reusable interface components     |
| Lucide         | Interface iconography             |

### Backend and Infrastructure

| Technology        | Purpose                               |
| ----------------- | ------------------------------------- |
| Node.js 24        | JavaScript runtime                    |
| NestJS            | Modular backend framework             |
| PostgreSQL 17     | Relational database                   |
| Prisma ORM        | Database access and migrations        |
| REST API          | Application communication             |
| Swagger / OpenAPI | API documentation                     |
| Vitest            | Automated testing                     |
| Supertest         | HTTP endpoint testing                 |
| Docker            | Reproducible application environments |
| Docker Compose    | Local database infrastructure         |
| npm Workspaces    | Monorepo dependency management        |
| ESLint / Oxlint   | Static code analysis                  |
| Prettier          | Code formatting                       |

## System Architecture

```mermaid
flowchart TD
    Customer[Customer Browser]
    Administrator[Administrator Browser]

    Storefront[React Storefront]
    Admin[React Administration Dashboard]

    API[NestJS REST API]

    Catalogue[Catalogue and Configuration]
    Auth[Authentication and Permissions]
    Inventory[Inventory Management]
    Media[Media and 3D Assets]
    Content[Storefront Content]
    Dashboard[Dashboard Statistics]

    Database[(PostgreSQL)]
    Storage[(Persistent Media Storage)]

    Customer --> Storefront
    Administrator --> Admin

    Storefront --> API
    Admin --> API

    API --> Catalogue
    API --> Auth
    API --> Inventory
    API --> Media
    API --> Content
    API --> Dashboard

    Catalogue --> Database
    Auth --> Database
    Inventory --> Database
    Media --> Database
    Content --> Database
    Dashboard --> Database

    Media --> Storage
    Content --> Storage
```

The storefront and administration dashboard operate as independent React applications connected to a shared NestJS backend.

A shared TypeScript package defines application contracts and domain types, reducing duplication and maintaining consistency between frontend and backend implementations.

PostgreSQL stores catalogue information, product variants, inventory, administrator sessions and storefront content. Product images and 3D models are stored separately in filesystem-based media storage.

## Repository Structure

```text
aether-audio/
├── apps/
│   ├── storefront/
│   │   ├── src/
│   │   │   ├── assets/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── services/
│   │   │   └── stores/
│   │   └── package.json
│   │
│   ├── admin/
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   ├── pages/
│   │   │   └── services/
│   │   └── package.json
│   │
│   └── api/
│       ├── prisma/
│       │   ├── migrations/
│       │   ├── scripts/
│       │   ├── seeds/
│       │   └── schema.prisma
│       ├── scripts/
│       ├── seed-assets/
│       ├── src/
│       │   └── modules/
│       ├── storage/
│       ├── test/
│       └── package.json
│
├── packages/
│   └── shared/
│       ├── src/
│       │   └── contracts/
│       └── package.json
│
├── compose.yaml
├── Dockerfile
├── .dockerignore
├── .nvmrc
├── package.json
├── package-lock.json
├── vercel.json
└── README.md
```

The structure above highlights the main application directories. Generated files, build outputs and local media storage are excluded from version control.

## Getting Started

### Prerequisites

- Node.js 24.x
- npm 11.x recommended
- Docker with Docker Compose
- Git

If you use Node Version Manager:

```bash
nvm install 24
nvm use
```

Node.js 24 is required. Earlier Node.js versions may be incompatible with the Prisma and build tooling used by this project.

Ensure Docker is running before starting the database.

### 1. Clone the Repository

```bash
git clone https://github.com/AhmedAdelAtta/aether-audio.git
cd aether-audio
```

### 2. Install Dependencies

Install dependencies for all applications and shared packages from the repository root.

```bash
npm ci
```

### 3. Configure Environment Variables

Create local environment files using the supplied examples.

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/admin/.env.example apps/admin/.env
cp apps/storefront/.env.example apps/storefront/.env
```

The example files provide the configuration required for local development.

The root environment file configures the PostgreSQL Docker service. The API environment file configures database connectivity, application settings and allowed frontend origins.

The frontend environment files configure the backend API URL.

Do not commit actual environment files or production credentials.

### 4. Start PostgreSQL

```bash
npm run db:up
```

Check the database service:

```bash
npm run db:status
```

### 5. Initialize the Database

Generate the Prisma client:

```bash
npm run db:generate
```

Apply the committed database migrations:

```bash
npm run db:deploy
```

Initialize the catalogue and synchronize the bundled media assets:

```bash
npm run db:seed
```

The seed includes demonstration products, categories, finishes, materials, product variants, specifications, inventory and media assets.

Seeding is intended for initial setup. Repeated seeding may recreate deleted demonstration records.

### 6. Create the Demo Administrator

```bash
npm run admin:demo
```

This command creates or resets the local demonstration administrator.

### 7. Start the Applications

```bash
npm run dev
```

The root development command starts the shared package watcher, NestJS API, administration dashboard and storefront.

## Application URLs

| Application              | Local URL                    |
| ------------------------ | ---------------------------- |
| Storefront               | http://localhost:5173        |
| Administration Dashboard | http://localhost:5174        |
| REST API                 | http://localhost:3000/api/v1 |
| Swagger Documentation    | http://localhost:3000/docs   |
| PostgreSQL               | localhost:5432               |

## Demo Administrator Credentials

The following credentials are provided for local evaluation of the administration dashboard.

| Field    | Value   |
| -------- | ------- |
| Username | `admin` |
| Password | `1234`  |

The demo administrator has full administration permissions.

These credentials are intentionally simple to make local portfolio evaluation easier. They are restricted to the development environment and must not be used for a public production administrator account.

To reset the local demo administrator:

```bash
npm run admin:demo
```

## Environment Configuration

### API

| Variable                        | Purpose                                                 |
| ------------------------------- | ------------------------------------------------------- |
| `NODE_ENV`                      | Application environment                                 |
| `PORT`                          | API listening port                                      |
| `API_PREFIX`                    | REST API route prefix                                   |
| `DATABASE_URL`                  | PostgreSQL connection string                            |
| `CORS_ORIGINS`                  | Allowed frontend origins                                |
| `ADMIN_ORIGINS`                 | Trusted administration origins                          |
| `SWAGGER_ENABLED`               | Enable or disable Swagger documentation                 |
| `ALLOW_PRODUCTION_SEED`         | Explicit production catalogue initialization approval   |
| `ALLOW_PRODUCTION_ADMIN_CREATE` | Explicit production administrator provisioning approval |

### Frontend Applications

| Variable        | Purpose                         |
| --------------- | ------------------------------- |
| `VITE_API_URL`  | Backend API base URL            |
| `VITE_APP_NAME` | Administration application name |

Vite environment variables are embedded into the frontend during the build process. Changing a production API URL requires rebuilding the corresponding frontend.

Never place secrets in variables prefixed with `VITE_`.

## Database Management

The project uses Prisma ORM with PostgreSQL and committed database migrations.

The database models cover:

- Products and categories
- Product finishes and materials
- Product variants and specifications
- Inventory and stock movements
- Product media
- Versioned 3D model assets
- Administrators and sessions
- Homepage content
- Storefront settings

Prices are stored as integer monetary units to avoid floating-point rounding errors.

### Database Commands

| Command                       | Description                                                    |
| ----------------------------- | -------------------------------------------------------------- |
| `npm run db:up`               | Start PostgreSQL                                               |
| `npm run db:stop`             | Stop PostgreSQL                                                |
| `npm run db:down`             | Remove local database containers while retaining named volumes |
| `npm run db:restart`          | Restart PostgreSQL                                             |
| `npm run db:status`           | Display database service status                                |
| `npm run db:shell`            | Open PostgreSQL shell                                          |
| `npm run db:generate`         | Generate Prisma client                                         |
| `npm run db:validate`         | Validate Prisma schema                                         |
| `npm run db:format`           | Format Prisma schema                                           |
| `npm run db:migrate`          | Create and apply development migrations                        |
| `npm run db:deploy`           | Apply committed migrations                                     |
| `npm run db:migration-status` | Check migration status                                         |
| `npm run db:seed`             | Initialize demonstration catalogue and assets                  |
| `npm run db:studio`           | Open Prisma Studio                                             |
| `npm run assets:sync`         | Synchronize bundled media assets                               |

Avoid running `docker compose down -v` unless you intentionally want to delete the local database volume and its contents.

## API Documentation

Swagger documentation is available in local development at:

http://localhost:3000/docs

The REST API provides public catalogue and storefront endpoints alongside protected administration endpoints.

### Public API Areas

- Categories
- Products
- Finishes and materials
- Product variants
- Product specifications
- Product media
- Product comparison
- Product configuration validation
- Homepage content
- Storefront settings

### Protected API Areas

- Administrator authentication
- Dashboard statistics
- Product management
- Catalogue management
- Inventory and specifications
- Product media management
- 3D model management
- Homepage management
- Storefront settings

Protected operations enforce administrator sessions and the permissions required by each endpoint. State-changing administration requests also require CSRF validation.

## Media and 3D Asset Management

The project separates bundled demonstration assets from runtime uploads.

```text
apps/api/seed-assets/
apps/api/storage/
```

The `seed-assets` directory contains the original demonstration images and GLB model.

The `storage` directory contains the assets served by the API, including uploaded and replacement media.

The asset synchronization command copies missing bundled files into runtime storage without overwriting existing files.

```bash
npm run assets:sync
```

Runtime storage is excluded from version control.

Production deployments must mount persistent storage at the configured API storage directory to preserve uploaded images and 3D models across redeployments.

### 3D Model Compatibility

The bundled headphone model contains named materials and model components used by the Studio configurator.

Additional GLB files can be uploaded through the administration dashboard. However, compatibility with dynamic finishes, material changes and exploded-view animations depends on the structure of the uploaded model.

Arbitrary GLB files are not automatically guaranteed to support every Studio feature.

## Testing and Code Quality

The project includes automated backend unit tests and end-to-end API tests.

Test coverage areas include:

- Password hashing and verification
- Session token utilities
- Product catalogue responses
- Product filtering and pagination
- Variant availability
- Product configuration validation
- Product comparison
- API response contracts

The API end-to-end tests require a running, initialized local database.

### Validation Commands

Run TypeScript validation:

```bash
npm run typecheck
```

Run static code analysis:

```bash
npm run lint
```

Run API unit tests:

```bash
npm run test:api
```

Run API end-to-end tests:

```bash
npm run test:api:e2e
```

Run the combined backend test workflow:

```bash
npm run test:catalogue
```

Check formatting:

```bash
npm run format:check
```

Format supported application workspaces:

```bash
npm run format
```

The automated tests focus on backend logic and API contracts. Comprehensive browser-based storefront and administration testing is outside the current scope.

## Production Builds

Build all applications:

```bash
npm run build
```

Individual build commands:

```bash
npm run build:shared
npm run build:api
npm run build:admin
npm run build:storefront
```

Preview the compiled storefront:

```bash
npm run preview
```

Preview the compiled administration dashboard:

```bash
npm run preview:admin
```

Frontend preview servers still require a running API.

## Docker

Docker provides a reproducible environment for building and running the backend and administration dashboard.

The production Docker image contains:

- Node.js 24
- Application dependencies
- Compiled shared package
- Compiled NestJS API
- Compiled React administration dashboard
- Prisma migration and provisioning tools
- Bundled demonstration assets

### Build the Docker Image

From the repository root:

```bash
docker build --build-arg VITE_API_URL=http://localhost:3000/api/v1 -t aether-production:local .
```

Verify the image:

```bash
docker images aether-production
```

Verify the compiled application artifacts:

```bash
docker run --rm --entrypoint sh aether-production:local -c 'test -f /app/apps/api/dist/main.js && test -f /app/apps/admin/dist/index.html && test -d /app/apps/admin/dist/admin-assets && test -f /app/packages/shared/dist/index.js && echo "All production build artifacts verified"'
```

Building the image does not start the application or modify the database.

The production container requires a reachable PostgreSQL database, runtime environment variables and persistent media storage.

## Deployment Architecture

The project is structured to support independent storefront hosting and a combined backend and administration deployment.

```mermaid
flowchart TD
    GitHub[GitHub Repository]

    Vercel[Storefront Hosting]
    Container[Docker Application Service]

    Storefront[React Storefront]
    Admin[React Admin Dashboard]
    API[NestJS API]

    Database[(Hosted PostgreSQL)]
    Volume[(Persistent Media Volume)]

    GitHub --> Vercel
    GitHub --> Container

    Vercel --> Storefront
    Container --> Admin
    Container --> API

    Storefront --> API
    Admin --> API

    API --> Database
    API --> Volume
```

The storefront can be deployed independently using the included Vercel configuration.

The administration dashboard is compiled into the Docker image and served by NestJS in production. This allows the administration interface and protected API to share the same origin.

### Production Storage

The Docker deployment expects persistent media storage mounted at:

```text
/app/apps/api/storage
```

### Production Startup

The production startup script:

1. Applies pending database migrations.
2. Synchronizes missing bundled media assets.
3. Initializes the demonstration catalogue only when explicitly enabled.
4. Starts the NestJS API and administration dashboard.

Production catalogue initialization requires:

```dotenv
ALLOW_PRODUCTION_SEED=true
```

Disable this setting after initial provisioning.

### Production Administrator

Production administrator creation requires a private email address and a strong password.

Supply the following variables securely through the hosting environment:

```dotenv
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_FIRST_NAME=
ADMIN_LAST_NAME=
ALLOW_PRODUCTION_ADMIN_CREATE=true
```

Run the administrator provisioning command within the configured production environment:

```bash
npm run admin:create
```

Remove the temporary provisioning credentials and disable the approval flag afterward.

The local demo administrator command must not be used for production deployments.

### Production Considerations

A hosted deployment requires:

- HTTPS
- Secure database credentials
- Correct frontend and administrator origins
- Persistent media storage
- Private administrator credentials
- Database and media backups
- Production runtime verification

The Docker build has been verified locally. Hosted deployment and production runtime verification are separate steps.

## Engineering Approach

The project emphasizes practical engineering decisions across the complete application lifecycle.

- Modular, feature-based application architecture
- Independent frontend and backend applications
- Shared TypeScript application contracts
- Database-driven catalogue and content
- Relational data modelling and constraints
- Configuration-specific shopping bag identity
- Integer-based monetary calculations
- Server-side configuration validation
- Database-backed administrator sessions
- Permission-based access control
- Transactional catalogue and inventory updates
- Versioned 3D model management
- Explicit Three.js resource cleanup
- Route-level code splitting
- Deferred loading of selected storefront sections
- Responsive and reusable interface components
- Reproducible database migrations
- Containerized production builds

The implementation deliberately balances functionality and maintainability without introducing unnecessary infrastructure for a portfolio-scale application.

## Project Scope and Limitations

AETHER Audio is a fictional brand and an independent full-stack portfolio project.

The product specifications, pricing, inventory and shopping experience are demonstration data.

- Checkout is simulated.
- No real payments or financial transactions are processed.
- Customer accounts and persistent order management are outside the current scope.
- Inventory is managed through the administration dashboard but is not automatically decremented by simulated checkout.
- Audio technology demonstrations are simulations, not measurements of real headphone performance.
- Product photography was created using generative AI.
- The original configurable headphone model was constructed in Blender and exported in GLB format.
- The project is not presented as an audited or enterprise-certified commerce platform.

## Development Methodology

The project was developed iteratively, progressing from an interactive frontend experience to a complete database-driven platform.

AI-assisted development tools supported implementation, debugging, refactoring and technical documentation. Architecture decisions, integration work and validation were carried out through iterative development and review.

## Author

**Ahmed Adel**

Senior Full-Stack Engineer

GitHub: [AhmedAdelAtta](https://github.com/AhmedAdelAtta)

---

AETHER Audio — Sound, without limits.
