# GameVault Product Listing - Development Plan

> **Status:** IN PROGRESS
> **Started:** 2026-02-12
> **Last Updated:** 2026-02-12
> **Tool:** Claude Code (claude-opus-4-6)
> **Reference:** [requirements.md](./requirements.md)

This is a live document. Each phase is updated with status, notes, and issues as code generation progresses.

---

## Phase Overview

| #   | Phase                          | Status      | Started | Completed |
| --- | ------------------------------ | ----------- | ------- | --------- |
| 1   | Project Scaffolding            | NOT STARTED | -       | -         |
| 2   | Backend - Django Setup         | NOT STARTED | -       | -         |
| 3   | Backend - Models & Migrations  | NOT STARTED | -       | -         |
| 4   | Backend - Seed Data Command    | NOT STARTED | -       | -         |
| 5   | Backend - REST API             | NOT STARTED | -       | -         |
| 6   | Backend - Ollama Integration   | NOT STARTED | -       | -         |
| 7   | Frontend - Project Setup       | NOT STARTED | -       | -         |
| 8   | Frontend - Shared Components   | NOT STARTED | -       | -         |
| 9   | Frontend - User Site           | NOT STARTED | -       | -         |
| 10  | Frontend - Admin Site          | NOT STARTED | -       | -         |
| 11  | Docker & Deployment            | NOT STARTED | -       | -         |
| 12  | Integration Testing & Polish   | NOT STARTED | -       | -         |

---

## Phase 1: Project Scaffolding

**Goal:** Create the monorepo directory structure, configuration files, and environment templates.

### Tasks

- [ ] Create root directory structure (`backend/`, `frontend/`, `nginx/`, `docs/`)
- [ ] Create `.env.example` with all environment variables from requirements Section 8.3
- [ ] Create `.gitignore` (Python, Node, Docker, IDE files)
- [ ] Create root `docker-compose.yml` (placeholder services, final configuration in Phase 11)
- [ ] Create `docker-compose.override.yml` for development mode

### Deliverables

- Complete directory skeleton matching requirements Section 3
- `.env.example` with documented variables
- `.gitignore` covering all stack components

### Progress Log

```
(Updated during implementation)
```

---

## Phase 2: Backend - Django Setup

**Goal:** Initialize Django project with proper settings, dependencies, and app structure.

### Tasks

- [ ] Create `backend/requirements.txt` with pinned dependencies:
  - Django 5.x
  - djangorestframework
  - django-cors-headers
  - psycopg2-binary
  - gunicorn
  - requests (for Ollama HTTP calls)
  - django-filter
- [ ] Initialize Django project in `backend/` with project name `config`
- [ ] Create `products` Django app
- [ ] Configure `config/settings.py`:
  - Database: PostgreSQL from environment variables
  - Installed apps: rest_framework, corsheaders, products
  - REST framework defaults (pagination class, page size 12)
  - CORS configuration for development
  - Ollama settings from environment variables
- [ ] Configure `config/urls.py` with API namespace

### Deliverables

- Working Django project that starts with `python manage.py runserver`
- Settings reading all config from environment variables
- Empty `products` app registered

### Progress Log

```
(Updated during implementation)
```

---

## Phase 3: Backend - Models & Migrations

**Goal:** Implement all database models per requirements Section 4.

### Tasks

- [ ] Implement `Category` model (Section 4.1)
- [ ] Implement `Product` model (Section 4.2)
- [ ] Implement `ProductSpec` model with unique_together constraint (Section 4.3)
- [ ] Implement `ProductTag` model with M2M relationship (Section 4.4)
- [ ] Implement `ProductVariant` model (Section 4.5)
- [ ] Implement `ProductImage` model with optional variant FK (Section 4.6)
- [ ] Add `__str__` methods to all models
- [ ] Add database indexes on slug fields
- [ ] Generate and verify migrations
- [ ] Register models in `products/admin.py` (Django admin for debugging)

### Deliverables

- All 6 models implemented in `products/models.py`
- Migration files generated
- Models visible in Django admin

### Validation

```bash
python manage.py makemigrations --check  # Should report no new migrations
python manage.py migrate                 # Should apply cleanly
```

### Progress Log

```
(Updated during implementation)
```

---

## Phase 4: Backend - Seed Data Command

**Goal:** Create management command to populate database from `mock-products.json`.

### Tasks

- [ ] Create `products/management/commands/seed_data.py`
- [ ] Read and parse `docs/mock-products.json`
- [ ] Create categories from `meta.categories`
- [ ] For each product, create:
  - Product record
  - ProductSpec records (from `specs` object)
  - ProductTag records (from `tags` array, using `get_or_create`)
  - ProductVariant records (from `variants` array)
  - ProductImage records (from `images` array, linking to variants by name)
- [ ] Make command idempotent (use `update_or_create` / `get_or_create`)
- [ ] Add `--clear` flag to optionally wipe data before seeding
- [ ] Add stdout output for progress reporting

### Deliverables

- `python manage.py seed_data` populates all 10 products with related data
- Running the command twice produces no duplicates
- `python manage.py seed_data --clear` resets and re-seeds

### Validation

```bash
python manage.py seed_data
# Verify: 2 categories, 10 products, specs/tags/variants/images all present
python manage.py seed_data  # Second run - no duplicates
```

### Progress Log

```
(Updated during implementation)
```

---

## Phase 5: Backend - REST API

**Goal:** Implement all API endpoints per requirements Section 5.

### Tasks

#### Serializers (`products/serializers.py`)

- [ ] `CategorySerializer` (with product count annotation)
- [ ] `ProductTagSerializer`
- [ ] `ProductSpecSerializer`
- [ ] `ProductVariantSerializer`
- [ ] `ProductImageSerializer`
- [ ] `ProductListSerializer` (lightweight, for list views)
- [ ] `ProductDetailSerializer` (nested specs, tags, variants, images)
- [ ] `ProductWriteSerializer` (for create/update with nested writes)

#### Views (`products/views.py`)

- [ ] `CategoryViewSet` (CRUD, lookup by slug)
- [ ] `ProductViewSet` (CRUD, lookup by slug, with filters)
  - Filtering: category, brand, tag, min_price, max_price, search
  - Ordering: price, -price, name
  - Pagination: page, page_size (max 100)
  - Query optimization: `select_related('category')`, `prefetch_related('tags', 'specs', 'variants', 'images')`
- [ ] `ProductVariantViewSet` (nested under product)
- [ ] `ProductImageViewSet` (nested under product)
- [ ] `ProductSpecViewSet` (nested under product)
- [ ] `TagViewSet` (list, create, delete)

#### URLs (`products/urls.py`)

- [ ] Register all viewsets with DRF router
- [ ] Configure nested routes for product sub-resources
- [ ] Wire into `config/urls.py` under `/api/v1/`

### Deliverables

- All endpoints from requirements Section 5.2 operational
- Filtering, search, ordering, and pagination working
- Correct response format matching Section 5.3

### Validation

```bash
# After seeding, test key endpoints:
curl http://localhost:8000/api/v1/categories/
curl http://localhost:8000/api/v1/products/
curl http://localhost:8000/api/v1/products/neostation-6-pro/
curl http://localhost:8000/api/v1/products/?category=game-consoles&ordering=-price
curl http://localhost:8000/api/v1/products/?search=wireless&min_price=50
```

### Progress Log

```
(Updated during implementation)
```

---

## Phase 6: Backend - Ollama Integration

**Goal:** Implement AI-powered description generation and tag suggestion endpoints.

### Tasks

- [ ] Create `products/ai_service.py` - Ollama HTTP client wrapper
  - Read `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_ENABLED`, `OLLAMA_TIMEOUT` from settings
  - `generate_description(name, brand, category, specs, tags)` -> `{short_description, description}`
  - `suggest_tags(name, brand, category, description)` -> `[tag1, tag2, ...]`
  - Handle connection errors, timeouts gracefully (return error response, don't crash)
- [ ] Create `POST /api/v1/ai/generate-description/` endpoint
  - Request body: `{name, brand, category, specs, tags}`
  - Response: `{short_description, description}`
  - Returns 503 if Ollama is disabled or unreachable
- [ ] Create `POST /api/v1/ai/suggest-tags/` endpoint
  - Request body: `{name, brand, category, description}`
  - Response: `{tags: [...]}`
  - Returns 503 if Ollama is disabled or unreachable
- [ ] Create `GET /api/v1/ai/status/` endpoint
  - Returns whether Ollama is enabled and reachable
  - Frontend uses this to show/hide AI buttons

### Deliverables

- AI endpoints functional when Ollama is running and `OLLAMA_ENABLED=true`
- Graceful degradation when Ollama is unavailable
- Status endpoint for frontend feature detection

### Validation

```bash
# With OLLAMA_ENABLED=false:
curl -X POST http://localhost:8000/api/v1/ai/generate-description/  # -> 503
curl http://localhost:8000/api/v1/ai/status/                         # -> {"enabled": false}

# With OLLAMA_ENABLED=true and Ollama running:
curl -X POST http://localhost:8000/api/v1/ai/generate-description/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Controller", "brand": "TestBrand", "category": "accessories"}'
# -> {"short_description": "...", "description": "..."}
```

### Progress Log

```
(Updated during implementation)
```

---

## Phase 7: Frontend - Project Setup

**Goal:** Initialize React + TypeScript + Vite project with routing, API client, and type definitions.

### Tasks

- [ ] Initialize Vite project with React + TypeScript template in `frontend/`
- [ ] Install dependencies:
  - react-router-dom (routing)
  - axios (HTTP client)
  - UI library or CSS framework (decision point - see notes)
- [ ] Configure `vite.config.ts`:
  - API proxy to backend for development (`/api` -> `http://localhost:8000`)
  - Path aliases (`@/` -> `src/`)
- [ ] Configure `tsconfig.json` with strict mode
- [ ] Create TypeScript type definitions in `src/types/`:
  - `Category`, `Product`, `ProductSpec`, `ProductTag`, `ProductVariant`, `ProductImage`
  - API response types (`PaginatedResponse<T>`)
  - Form input types for admin
- [ ] Create API client in `src/api/`:
  - `client.ts` - Axios instance with base URL config
  - `categories.ts` - Category CRUD functions
  - `products.ts` - Product CRUD + filter functions
  - `ai.ts` - AI endpoint functions + status check
- [ ] Set up routing in `src/App.tsx`:
  - User routes (`/`, `/category/:slug`, `/product/:slug`)
  - Admin routes (`/admin`, `/admin/products`, `/admin/products/new`, etc.)
- [ ] Create layout components:
  - `UserLayout` - Header with GameVault branding + nav + footer
  - `AdminLayout` - Admin sidebar/header + content area

### Decision Point

> **UI Library:** Choose one before proceeding. Options:
> - Tailwind CSS (utility-first, no component library)
> - Ant Design (full component library, good for admin forms)
> - Shadcn/ui + Tailwind (modern, composable components)
>
> Decision will be recorded here during implementation.

### Deliverables

- Vite dev server running with hot reload
- All routes rendering placeholder pages
- API client functions ready (untested until backend is running)
- Type definitions matching backend models

### Progress Log

```
(Updated during implementation)
```

---

## Phase 8: Frontend - Shared Components

**Goal:** Build reusable UI components used across both user and admin sites.

### Tasks

- [ ] `Breadcrumb` - Navigation breadcrumb trail
- [ ] `ProductCard` - Card component for product grid display
  - Image, name, brand, price, short description
  - Click navigates to product detail
- [ ] `Pagination` - Page navigation controls
- [ ] `LoadingSpinner` - Loading state indicator
- [ ] `ErrorMessage` - Error display component
- [ ] `ConfirmDialog` - Modal confirmation dialog (for delete actions)
- [ ] `TagBadge` - Tag chip/badge display
- [ ] `PriceDisplay` - Formatted price with currency
- [ ] `EmptyState` - "No results" / empty list display

### Deliverables

- All shared components implemented and importable
- Components are stateless/presentational where possible

### Progress Log

```
(Updated during implementation)
```

---

## Phase 9: Frontend - User Site

**Goal:** Implement all user-facing pages per requirements Section 7.2.

### Tasks

#### Home Page (`/`) — Section 7.2.1

- [ ] Fetch categories from API with product counts
- [ ] Display categories as card grid
- [ ] Each card shows category name and product count
- [ ] Click navigates to `/category/{slug}`
- [ ] Loading and error states

#### Category Product Listing (`/category/:slug`) — Section 7.2.2

- [ ] Fetch products filtered by category slug
- [ ] Product grid using `ProductCard` component
- [ ] Filtering sidebar:
  - [ ] Brand filter (checkboxes, derived from current results)
  - [ ] Price range inputs (min/max)
  - [ ] Tag filter (checkboxes)
- [ ] Sort dropdown (Price low-high, Price high-low, Name A-Z)
- [ ] Pagination controls
- [ ] Breadcrumb navigation (Home > Category Name)
- [ ] URL query parameter sync for filters (shareable filter URLs)
- [ ] Loading and empty states

#### Product Detail Page (`/product/:slug`) — Section 7.2.3

- [ ] Fetch single product with full details
- [ ] Image gallery:
  - [ ] Main image display
  - [ ] Variant-based image switching
- [ ] Product info: name, brand, price
- [ ] Short description (highlighted/emphasized)
- [ ] Full description
- [ ] Specs table (key-value)
- [ ] Tags as chips/badges
- [ ] Variant selector (color swatches)
  - [ ] Clicking a swatch updates the main image
- [ ] Breadcrumb (Home > Category > Product Name)
- [ ] Loading and error states

### Deliverables

- All 3 user pages fully functional
- Responsive layout (desktop and mobile)
- Filters sync with URL query parameters

### Progress Log

```
(Updated during implementation)
```

---

## Phase 10: Frontend - Admin Site

**Goal:** Implement all admin pages per requirements Section 7.3.

### Tasks

#### Admin Dashboard (`/admin`) — Section 7.3.1

- [ ] Fetch summary statistics from API
- [ ] Display total products and categories counts
- [ ] Products per category breakdown (list or simple chart)
- [ ] Quick action links: "Add Product", "Add Category"

#### Product List (`/admin/products`) — Section 7.3.2

- [ ] Fetch paginated product list
- [ ] Table with columns: Thumbnail, Name, Category, Brand, Price, Actions
- [ ] Search bar (filters by name via API)
- [ ] Edit button -> navigates to edit form
- [ ] Delete button -> confirmation dialog -> DELETE API call
- [ ] "Add New Product" button -> navigates to create form

#### Product Form (`/admin/products/new`, `/admin/products/:slug/edit`) — Section 7.3.3

- [ ] Form for all product fields:
  - [ ] Product ID, Name, Slug (auto-generate from name)
  - [ ] Category (dropdown, populated from API)
  - [ ] Subcategory (text, optional)
  - [ ] Brand, Price, Currency
  - [ ] Short Description, Description (textareas)
  - [ ] Tags (multi-select / tag input)
- [ ] Dynamic Specs section:
  - [ ] Add/remove key-value rows
  - [ ] "Add Spec" button
- [ ] Dynamic Variants section:
  - [ ] Add/remove entries (name + color picker)
  - [ ] "Add Variant" button
- [ ] Dynamic Images section:
  - [ ] Add/remove entries (URL + alt + variant dropdown)
  - [ ] "Add Image" button
- [ ] AI Actions (conditional on Ollama status):
  - [ ] Check `/api/v1/ai/status/` on page load
  - [ ] "Generate Description" button (calls AI endpoint, fills fields)
  - [ ] "Suggest Tags" button (calls AI endpoint, populates tags)
  - [ ] Show loading state during AI generation
  - [ ] Hide buttons when Ollama is disabled
- [ ] Form validation (required fields, price format)
- [ ] Submit: POST (create) or PUT (update) to API
- [ ] Cancel: navigate back to product list
- [ ] Success/error feedback after submit
- [ ] Edit mode: pre-populate all fields from API response

#### Category List (`/admin/categories`) — Section 7.3.4

- [ ] Fetch all categories
- [ ] Table with columns: Name, Slug, Product Count, Actions
- [ ] Edit button -> navigates to edit form
- [ ] Delete button -> confirmation dialog
  - [ ] Prevent deletion if category has products (show warning)
- [ ] "Add New Category" button

#### Category Form (`/admin/categories/new`, `/admin/categories/:slug/edit`) — Section 7.3.5

- [ ] Name input
- [ ] Slug input (auto-generated from name, editable)
- [ ] Save / Cancel buttons
- [ ] Edit mode: pre-populate from API

### Deliverables

- Full CRUD for products and categories
- Dynamic form sections for specs, variants, images
- AI integration buttons (conditionally visible)
- Delete confirmations with safety checks

### Progress Log

```
(Updated during implementation)
```

---

## Phase 11: Docker & Deployment

**Goal:** Create production-ready Docker configuration per requirements Section 8.

### Tasks

#### Dockerfiles

- [ ] `backend/Dockerfile`:
  - Base: `python:3.12-slim`
  - Install dependencies from `requirements.txt`
  - Copy application code
  - Expose port 8000
  - Entrypoint: run migrations, seed data, start Gunicorn
- [ ] `frontend/Dockerfile`:
  - Stage 1: `node:20-alpine` - install deps, build Vite project
  - Stage 2: `nginx:alpine` - copy build output, serve static files
- [ ] `nginx/Dockerfile`:
  - Base: `nginx:alpine`
  - Copy custom `nginx.conf`

#### Nginx Configuration

- [ ] `nginx/nginx.conf`:
  - Upstream `backend` -> `backend:8000`
  - `location /api/` -> proxy to backend
  - `location /` -> serve frontend static files
  - `location /images/` -> serve product images from volume
  - Gzip compression
  - Proxy headers (X-Forwarded-For, Host)

#### Docker Compose

- [ ] `docker-compose.yml` (production):
  - `db` service: postgres:16-alpine, persistent volume, healthcheck
  - `backend` service: build from backend/, depends on db, env from .env
  - `frontend` service: build from frontend/, build args for API URL
  - `nginx` service: build from nginx/, ports 80:80, depends on backend + frontend
  - Named volumes: `postgres_data`, `static_files`, `product_images`
  - Network: `gamevault_network`
- [ ] `docker-compose.override.yml` (development):
  - Backend: volume mount `./backend:/app`, run with Django runserver
  - Frontend: volume mount `./frontend/src:/app/src`, run Vite dev server on port 5173
  - Expose backend port 8000 and frontend port 5173 directly
  - Skip nginx service (direct access in dev)

#### Startup Script

- [ ] `backend/entrypoint.sh`:
  - Wait for PostgreSQL to be ready
  - Run `python manage.py migrate`
  - Run `python manage.py seed_data`
  - Start Gunicorn (production) or runserver (development)

### Deliverables

- `docker-compose up` starts the full stack on port 80
- `docker-compose up` with override starts dev mode with hot reload
- Database persists across container restarts
- Seed data loaded automatically on first startup

### Validation

```bash
# Production mode
docker-compose up --build -d
curl http://localhost/api/v1/products/     # -> product list
curl http://localhost/                      # -> React app

# Development mode (with override)
docker-compose up --build
# Backend hot reload on http://localhost:8000
# Frontend hot reload on http://localhost:5173
```

### Progress Log

```
(Updated during implementation)
```

---

## Phase 12: Integration Testing & Polish

**Goal:** End-to-end validation, bug fixes, and final cleanup.

### Tasks

#### Integration Testing

- [ ] Full docker-compose startup from clean state
- [ ] Verify seed data is loaded (correct counts for products, categories)
- [ ] Test all API endpoints with curl/httpie
- [ ] Test user site flow: Home -> Category -> Product Detail
- [ ] Test admin site flow: Dashboard -> Product List -> Create -> Edit -> Delete
- [ ] Test admin category flow: List -> Create -> Edit -> Delete (with protection)
- [ ] Test AI features with Ollama enabled/disabled
- [ ] Test filtering, search, sorting, pagination
- [ ] Test variant image switching on product detail page

#### Cross-Browser / Responsive

- [ ] Verify responsive layout on mobile viewport
- [ ] Test on major browsers (Chrome, Firefox, Safari)

#### Error Handling

- [ ] API returns proper error codes (400, 404, 500)
- [ ] Frontend displays error messages for failed API calls
- [ ] Ollama unavailable -> graceful degradation (no crashes)
- [ ] Invalid form submissions show validation errors

#### Cleanup

- [ ] Remove console.log statements
- [ ] Verify `.env.example` has all required variables documented
- [ ] Verify `.gitignore` covers all generated files
- [ ] Final `docker-compose down -v && docker-compose up --build` test

### Deliverables

- Fully working application end-to-end
- No console errors in browser
- Clean container startup from scratch

### Progress Log

```
(Updated during implementation)
```

---

## Appendix A: Phase Dependencies

```
Phase 1  (Scaffolding)
  ├── Phase 2  (Django Setup)
  │     └── Phase 3  (Models)
  │           └── Phase 4  (Seed Data)
  │                 └── Phase 5  (REST API)
  │                       └── Phase 6  (Ollama)
  └── Phase 7  (Frontend Setup)
        └── Phase 8  (Shared Components)
              ├── Phase 9  (User Site)      ── requires Phase 5
              └── Phase 10 (Admin Site)     ── requires Phase 5 + 6
                    └── Phase 11 (Docker)   ── requires all above
                          └── Phase 12 (Testing)
```

**Parallelization opportunities:**
- Phases 2-6 (backend) and Phase 7 (frontend setup) can begin in parallel after Phase 1
- Phases 9 and 10 can be developed in parallel once Phase 8 is complete
- Phase 11 can begin partially during Phase 5 (Dockerfiles for backend/db)

## Appendix B: Claude Code Session Guidelines

When implementing each phase with Claude Code:

1. **Start each phase** by updating this document: set status to `IN PROGRESS` and record the start date
2. **Reference requirements.md** for exact specifications (field names, endpoint paths, response formats)
3. **Validate each phase** using the validation steps listed before marking as complete
4. **Log issues** encountered in the phase's Progress Log section
5. **Complete each phase** by updating status to `COMPLETED` with completion date and summary in Progress Log
6. **Commit after each phase** with a descriptive message: `feat(phase-N): <description>`

### Suggested Prompts Per Phase

| Phase | Prompt Approach |
|-------|----------------|
| 1 | "Create the project scaffolding per Phase 1 of the development plan" |
| 2 | "Set up the Django backend project per Phase 2. Reference requirements.md Section 2 and 8.3 for settings." |
| 3 | "Implement all Django models per requirements.md Section 4. Generate migrations." |
| 4 | "Create the seed_data management command per Phase 4. Use docs/mock-products.json as source." |
| 5 | "Implement all REST API endpoints per requirements.md Section 5. Include serializers, views, URLs, filters." |
| 6 | "Implement Ollama AI integration per requirements.md Section 6 and Phase 6 tasks." |
| 7 | "Initialize the React frontend per Phase 7. Set up Vite, routing, types, and API client." |
| 8 | "Build shared React components per Phase 8 task list." |
| 9 | "Implement user site pages per requirements.md Section 7.2." |
| 10 | "Implement admin site pages per requirements.md Section 7.3." |
| 11 | "Create all Docker configuration per requirements.md Section 8 and Phase 11 tasks." |
| 12 | "Run integration testing per Phase 12 checklist. Fix any issues found." |
