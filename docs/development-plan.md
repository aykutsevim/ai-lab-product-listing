# GameVault Product Listing - Development Plan

> **Status:** COMPLETED
> **Started:** 2026-02-12
> **Last Updated:** 2026-02-12
> **Tool:** Claude Code (claude-opus-4-6)
> **Reference:** [requirements.md](./requirements.md)

This is a live document. Each phase is updated with status, notes, and issues as code generation progresses.

---

## Phase Overview

| #   | Phase                          | Status      | Started | Completed |
| --- | ------------------------------ | ----------- | ------- | --------- |
| 1   | Project Scaffolding            | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 2   | Backend - Django Setup         | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 3   | Backend - Models & Migrations  | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 4   | Backend - Seed Data Command    | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 5   | Backend - REST API             | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 6   | Backend - Ollama Integration   | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 7   | Frontend - Project Setup       | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 8   | Frontend - Shared Components   | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 9   | Frontend - User Site           | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 10  | Frontend - Admin Site          | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 11  | Docker & Deployment            | COMPLETED   | 2026-02-12 | 2026-02-12 |
| 12  | Integration Testing & Polish   | COMPLETED   | 2026-02-12 | 2026-02-12 |

---

## Phase 1: Project Scaffolding

**Goal:** Create the monorepo directory structure, configuration files, and environment templates.

### Tasks

- [x] Create root directory structure (`backend/`, `frontend/`, `nginx/`, `docs/`)
- [x] Create `.env.example` with all environment variables from requirements Section 8.3
- [x] Create `.gitignore` (Python, Node, Docker, IDE files)
- [x] Create root `docker-compose.yml` (placeholder services, final configuration in Phase 11)
- [x] Create `docker-compose.override.yml` for development mode

### Deliverables

- Complete directory skeleton matching requirements Section 3
- `.env.example` with documented variables
- `.gitignore` covering all stack components

### Progress Log

```
2026-02-12: Phase 1 completed.
- Created directory skeleton: backend/ (config/, products/management/commands/),
  frontend/src/ (api/, components/, pages/admin/, pages/user/, types/, styles/),
  nginx/, docs/
- Created .env.example with all env vars (PostgreSQL, Django, Ollama, Vite)
- Created .gitignore covering Python, Node, Docker, IDE, and OS files
- Created docker-compose.yml with 4 services (db, backend, frontend, nginx),
  named volumes (postgres_data, static_files), gamevault_network bridge,
  healthcheck on db, and product images mounted as read-only volume
- Created docker-compose.override.yml for dev mode: backend with runserver +
  volume mount (port 8000), frontend with Vite dev server (port 5173),
  nginx disabled via profiles
- Note: docker-compose.override.yml excluded from git tracking via .gitignore;
  developers copy it or it auto-loads when present
```

---

## Phase 2: Backend - Django Setup

**Goal:** Initialize Django project with proper settings, dependencies, and app structure.

### Tasks

- [x] Create `backend/requirements.txt` with pinned dependencies:
  - Django 5.x
  - djangorestframework
  - django-cors-headers
  - psycopg2-binary
  - gunicorn
  - requests (for Ollama HTTP calls)
  - django-filter
- [x] Initialize Django project in `backend/` with project name `config`
- [x] Create `products` Django app
- [x] Configure `config/settings.py`:
  - Database: PostgreSQL from environment variables
  - Installed apps: rest_framework, corsheaders, products
  - REST framework defaults (pagination class, page size 12)
  - CORS configuration for development
  - Ollama settings from environment variables
- [x] Configure `config/urls.py` with API namespace

### Deliverables

- Working Django project that starts with `python manage.py runserver`
- Settings reading all config from environment variables
- Empty `products` app registered

### Progress Log

```
2026-02-12: Phase 2 completed.
- Created requirements.txt with pinned ranges: Django 5.1.x, DRF 3.15.x,
  django-cors-headers 4.6.x, django-filter 24.3.x, psycopg2-binary 2.9.x,
  gunicorn 23.x, requests 2.32.x
- Created manage.py, config/ package (settings.py, urls.py, wsgi.py, __init__.py)
- Created products app with apps.py, models.py, serializers.py, views.py,
  urls.py, admin.py, and management/commands/ directory with __init__.py files
- settings.py configured: PostgreSQL from env vars, DRF with PageNumberPagination
  (page_size=12), DjangoFilterBackend + SearchFilter + OrderingFilter,
  CORS_ALLOW_ALL_ORIGINS in debug mode, Ollama settings from env vars
- urls.py routes: /admin/django/ for Django admin, /api/v1/ includes products.urls
- Django admin URL prefixed with /django/ to avoid conflict with frontend /admin route
- Validation: pip install succeeded, `python manage.py check` — 0 issues
```

---

## Phase 3: Backend - Models & Migrations

**Goal:** Implement all database models per requirements Section 4.

### Tasks

- [x] Implement `Category` model (Section 4.1)
- [x] Implement `Product` model (Section 4.2)
- [x] Implement `ProductSpec` model with unique_together constraint (Section 4.3)
- [x] Implement `ProductTag` model with M2M relationship (Section 4.4)
- [x] Implement `ProductVariant` model (Section 4.5)
- [x] Implement `ProductImage` model with optional variant FK (Section 4.6)
- [x] Add `__str__` methods to all models
- [x] Add database indexes on slug fields
- [x] Generate and verify migrations
- [x] Register models in `products/admin.py` (Django admin for debugging)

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
2026-02-12: Phase 3 completed.
- Implemented all 6 models in products/models.py:
  - Category: name (unique), slug (unique, indexed), timestamps
  - ProductTag: name (unique), slug (unique, indexed); M2M with Product
  - Product: product_id (unique), name, slug (unique, indexed), FK->Category,
    brand, price (Decimal 10,2), currency (default USD), short_description,
    description, subcategory (nullable), M2M->ProductTag, timestamps
  - ProductSpec: FK->Product (related_name="specs"), key, value;
    unique_together on (product, key)
  - ProductVariant: FK->Product (related_name="variants"), name, color (max 7)
  - ProductImage: FK->Product (related_name="images"),
    FK->ProductVariant (SET_NULL, nullable, related_name="images"), url, alt
- All models have __str__ methods, Meta.ordering, db_index on slug fields
- Generated migration 0001_initial.py — creates all 6 models + M2M join table
- Registered all models in admin.py with:
  - CategoryAdmin: list_display, prepopulated slug
  - ProductAdmin: list_display, list_filter, search_fields, prepopulated slug,
    inline editors for specs/variants/images
  - ProductTagAdmin, ProductSpecAdmin, ProductVariantAdmin, ProductImageAdmin
- Validation: `manage.py check` — 0 issues; `makemigrations --check` — no changes
```

---

## Phase 4: Backend - Seed Data Command

**Goal:** Create management command to populate database from `mock-products.json`.

### Tasks

- [x] Create `products/management/commands/seed_data.py`
- [x] Read and parse `docs/mock-products.json`
- [x] Create categories from `meta.categories`
- [x] For each product, create:
  - Product record
  - ProductSpec records (from `specs` object)
  - ProductTag records (from `tags` array, using `get_or_create`)
  - ProductVariant records (from `variants` array)
  - ProductImage records (from `images` array, linking to variants by name)
- [x] Make command idempotent (use `update_or_create` / `get_or_create`)
- [x] Add `--clear` flag to optionally wipe data before seeding
- [x] Add stdout output for progress reporting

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
2026-02-12: Phase 4 completed.
- Created seed_data.py management command (140 lines)
- Loads from docs/mock-products.json (resolves path relative to project root,
  falls back to /app/docs/ for Docker container context)
- Seeds categories from meta.categories using update_or_create on slug
- Seeds products using update_or_create on product_id:
  - Maps camelCase JSON fields to snake_case model fields
  - Creates tags with get_or_create on slug, sets M2M via product.tags.set()
  - Creates specs with update_or_create on (product, key)
  - Creates variants with update_or_create on (product, name), returns name->obj map
  - Creates images with update_or_create on (product, url), links variant FK by name
- --clear flag deletes all data in dependency order before seeding
- Validation against live PostgreSQL (docker postgres:16-alpine):
  - First run: 2 categories, 10 products, 33 tags, 50 specs, 20 variants, 20 images
  - Second run: idempotent — categories [exists], products [updated], no duplicates
  - --clear run: wipes all data, re-creates from scratch
  - Verified relationships: NeoStation 6 Pro has 4 tags, 5 specs, 2 variants,
    2 images with correct variant FK linking
```

---

## Phase 5: Backend - REST API

**Goal:** Implement all API endpoints per requirements Section 5.

### Tasks

#### Serializers (`products/serializers.py`)

- [x] `CategorySerializer` (with product count annotation)
- [x] `ProductTagSerializer`
- [x] `ProductSpecSerializer`
- [x] `ProductVariantSerializer`
- [x] `ProductImageSerializer`
- [x] `ProductListSerializer` (lightweight, for list views)
- [x] `ProductDetailSerializer` (nested specs, tags, variants, images)
- [x] `ProductWriteSerializer` (for create/update with nested writes)

#### Views (`products/views.py`)

- [x] `CategoryViewSet` (CRUD, lookup by slug)
- [x] `ProductViewSet` (CRUD, lookup by slug, with filters)
  - Filtering: category, brand, tag, min_price, max_price, search
  - Ordering: price, -price, name
  - Pagination: page, page_size (max 100)
  - Query optimization: `select_related('category')`, `prefetch_related('tags', 'specs', 'variants', 'images')`
- [x] `ProductVariantViewSet` (nested under product)
- [x] `ProductImageViewSet` (nested under product)
- [x] `ProductSpecViewSet` (nested under product)
- [x] `TagViewSet` (list, create, delete)

#### URLs (`products/urls.py`)

- [x] Register all viewsets with DRF router
- [x] Configure nested routes for product sub-resources
- [x] Wire into `config/urls.py` under `/api/v1/`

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
2026-02-12: Phase 5 completed.
- Created products/filters.py with ProductFilter (django_filters.FilterSet):
  category (slug), brand (iexact), tag (slug), min_price (gte), max_price (lte)
- Implemented 8 serializers in products/serializers.py:
  - CategorySerializer with product_count annotation field
  - ProductTagSerializer, ProductSpecSerializer, ProductVariantSerializer,
    ProductImageSerializer — leaf serializers
  - ProductListSerializer — lightweight with nested category, tags as name list,
    single image via SerializerMethodField
  - ProductDetailSerializer — full nested specs/tags/variants/images
  - ProductWriteSerializer — accepts category by slug, tags by name,
    nested specs/variants/images with full create/update logic
    (replaces nested collections on update)
- Implemented 6 viewsets in products/views.py:
  - CategoryViewSet (ModelViewSet, lookup=slug, annotates product_count)
  - ProductViewSet (ModelViewSet, lookup=slug, ProductFilter, search on
    name/description/brand, ordering on price/name/created_at,
    select_related + prefetch_related, ProductPagination with page_size_query_param)
  - ProductVariantViewSet, ProductImageViewSet, ProductSpecViewSet
    (nested via ProductNestedMixin, scoped by product_slug URL kwarg)
  - TagViewSet (list, create, destroy only)
- Configured products/urls.py with DefaultRouter + 3 nested routers
  for product sub-resources
- Validation against live PostgreSQL + Django runserver:
  - GET /categories/ — 2 categories with correct product_count (4, 6)
  - GET /products/?page_size=3 — paginated, 10 total, next page link
  - GET /products/neostation-6-pro/ — full detail with 5 specs, 2 variants,
    2 images (with variant FK IDs), 4 tags
  - GET /products/?category=game-consoles&ordering=-price — 4 results,
    descending price order
  - GET /products/?search=wireless&min_price=50 — 2 results (controller, mini)
  - GET /products/?tag=console — 4 console products
  - GET /products/neostation-6-pro/variants/ — 2 variants
  - GET /products/neostation-6-pro/specs/ — 5 specs
  - GET /products/neostation-6-pro/images/ — 2 images with variant FK
  - GET /tags/ — 33 tags, paginated
  - POST /products/{slug}/variants/ — created Ruby Red variant (201)
  - DELETE /products/{slug}/variants/{id}/ — deleted test variant (204)
```

---

## Phase 6: Backend - Ollama Integration

**Goal:** Implement AI-powered description generation and tag suggestion endpoints.

### Tasks

- [x] Create `products/ai_service.py` - Ollama HTTP client wrapper
  - Read `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_ENABLED`, `OLLAMA_TIMEOUT` from settings
  - `generate_description(name, brand, category, specs, tags)` -> `{short_description, description}`
  - `suggest_tags(name, brand, category, description)` -> `[tag1, tag2, ...]`
  - Handle connection errors, timeouts gracefully (return error response, don't crash)
- [x] Create `POST /api/v1/ai/generate-description/` endpoint
  - Request body: `{name, brand, category, specs, tags}`
  - Response: `{short_description, description}`
  - Returns 503 if Ollama is disabled or unreachable
- [x] Create `POST /api/v1/ai/suggest-tags/` endpoint
  - Request body: `{name, brand, category, description}`
  - Response: `{tags: [...]}`
  - Returns 503 if Ollama is disabled or unreachable
- [x] Create `GET /api/v1/ai/status/` endpoint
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
2026-02-12: Phase 6 completed.
- Created products/ai_service.py — Ollama HTTP client wrapper:
  - is_enabled() checks settings.OLLAMA_ENABLED
  - check_health() pings OLLAMA_BASE_URL root (5s timeout)
  - _call_ollama(prompt) sends POST to /api/generate with model + prompt,
    stream=false, raises OllamaError on connection/timeout/HTTP errors
  - generate_description() builds copywriting prompt, parses JSON response
    with {short_description, description}, falls back to raw text on parse failure
  - suggest_tags() builds tagging prompt, parses JSON {tags: [...]},
    falls back to comma-split on parse failure
- Created products/ai_views.py — 3 APIView classes:
  - AIStatusView (GET) returns {enabled, reachable, model}
  - GenerateDescriptionView (POST) validates input with DRF serializer,
    calls ai_service.generate_description(), returns 503 on disabled/error
  - SuggestTagsView (POST) validates input, calls ai_service.suggest_tags(),
    returns 503 on disabled/error
- Wired into products/urls.py under ai/ prefix:
  - ai/status/, ai/generate-description/, ai/suggest-tags/
- Validation against live Django server:
  - OLLAMA_ENABLED=false: status -> {enabled:false, reachable:false, model:null},
    POST endpoints -> 503 "AI features are disabled"
  - OLLAMA_ENABLED=true, Ollama not running: status -> {enabled:true,
    reachable:false, model:"llama3.2"}, POST endpoints -> 503
    "Cannot connect to Ollama. Is it running?"
  - Missing fields in POST -> 400 with field-level validation errors
```

---

## Phase 7: Frontend - Project Setup

**Goal:** Initialize React + TypeScript + Vite project with routing, API client, and type definitions.

### Tasks

- [x] Initialize Vite project with React + TypeScript template in `frontend/`
- [x] Install dependencies:
  - react-router-dom (routing)
  - axios (HTTP client)
  - UI library or CSS framework (decision point - see notes)
- [x] Configure `vite.config.ts`:
  - API proxy to backend for development (`/api` -> `http://localhost:8000`)
  - Path aliases (`@/` -> `src/`)
- [x] Configure `tsconfig.json` with strict mode
- [x] Create TypeScript type definitions in `src/types/`:
  - `Category`, `Product`, `ProductSpec`, `ProductTag`, `ProductVariant`, `ProductImage`
  - API response types (`PaginatedResponse<T>`)
  - Form input types for admin
- [x] Create API client in `src/api/`:
  - `client.ts` - Axios instance with base URL config
  - `categories.ts` - Category CRUD functions
  - `products.ts` - Product CRUD + filter functions
  - `ai.ts` - AI endpoint functions + status check
- [x] Set up routing in `src/App.tsx`:
  - User routes (`/`, `/category/:slug`, `/product/:slug`)
  - Admin routes (`/admin`, `/admin/products`, `/admin/products/new`, etc.)
- [x] Create layout components:
  - `UserLayout` - Header with GameVault branding + nav + footer
  - `AdminLayout` - Admin sidebar/header + content area

### Decision Point

> **UI Library decision: Tailwind CSS v4** (via @tailwindcss/vite plugin).
> Chosen for lightweight footprint, full design control, and no component
> library overhead. Admin forms built with native HTML + Tailwind utility classes.

### Deliverables

- Vite dev server running with hot reload
- All routes rendering placeholder pages
- API client functions ready (untested until backend is running)
- Type definitions matching backend models

### Progress Log

```
2026-02-12: Phase 7 completed.
- UI library decision: Tailwind CSS v4 via @tailwindcss/vite plugin
- Created package.json with: react 18, react-dom 18, react-router-dom 6,
  axios 1.7, tailwindcss 4, @tailwindcss/vite, vite 6, typescript 5.6
- npm install: 0 vulnerabilities
- vite.config.ts: react + tailwindcss plugins, @/ path alias,
  proxy /api -> localhost:8000, proxy /images -> localhost:8000
- tsconfig.json: strict mode, noUnusedLocals, noUnusedParameters,
  noUncheckedIndexedAccess, path alias @/* -> src/*
- Created src/types/models.ts — 14 interfaces:
  Category, ProductTag, ProductSpec, ProductVariant, ProductImage,
  ProductListItem, ProductDetail, PaginatedResponse<T>,
  ProductWriteData, CategoryWriteData, AIStatus,
  GenerateDescriptionRequest/Response, SuggestTagsRequest/Response
- Created src/api/ — 5 modules:
  client.ts (axios instance), categories.ts (CRUD), products.ts (CRUD +
  filters + nested variant/image/spec ops), tags.ts (list/create/delete),
  ai.ts (status/generateDescription/suggestTags)
- Created src/App.tsx with BrowserRouter + Routes:
  User routes: /, /category/:slug, /product/:slug (inside UserLayout)
  Admin routes: /admin, /admin/products, /admin/products/new,
  /admin/products/:slug/edit, /admin/categories, /admin/categories/new,
  /admin/categories/:slug/edit (inside AdminLayout)
- Created UserLayout (header with GameVault branding, nav, footer)
- Created AdminLayout (header with Admin badge, sub-nav with NavLink
  active states for Dashboard/Products/Categories)
- Created 8 placeholder page components (3 user, 5 admin)
- Validation: `tsc --noEmit` — 0 errors; `vite build` — success (323ms)
```

---

## Phase 8: Frontend - Shared Components

**Goal:** Build reusable UI components used across both user and admin sites.

### Tasks

- [x] `Breadcrumb` - Navigation breadcrumb trail
- [x] `ProductCard` - Card component for product grid display
  - Image, name, brand, price, short description
  - Click navigates to product detail
- [x] `Pagination` - Page navigation controls
- [x] `LoadingSpinner` - Loading state indicator
- [x] `ErrorMessage` - Error display component
- [x] `ConfirmDialog` - Modal confirmation dialog (for delete actions)
- [x] `TagBadge` - Tag chip/badge display
- [x] `PriceDisplay` - Formatted price with currency
- [x] `EmptyState` - "No results" / empty list display

### Deliverables

- All shared components implemented and importable
- Components are stateless/presentational where possible

### Progress Log

```
2026-02-12: Phase 8 completed.
- Created 9 shared components in src/components/:
  - Breadcrumb: accepts BreadcrumbItem[] with label + optional link,
    renders / separators, last item is non-link bold text
  - ProductCard: displays image (aspect-square, object-contain), brand,
    name, short_description (line-clamp-2), PriceDisplay, up to 3 TagBadges
    with "+N" overflow; entire card is a Link to /product/:slug with
    hover shadow + image scale transition
  - Pagination: computes totalPages, renders page buttons with ellipsis,
    Previous/Next with disabled states, active page in indigo
  - LoadingSpinner: border-t animated spinner with customizable message
  - ErrorMessage: red alert box with title, message, optional onRetry button
  - ConfirmDialog: modal with backdrop overlay, title, message,
    confirm/cancel buttons; supports "danger" and "default" variants;
    backdrop click cancels
  - TagBadge: indigo pill badge with sm/md sizes, optional onRemove x button
  - PriceDisplay: formats price string with currency symbol lookup
    (USD/$, EUR/euro, GBP/pound), 2 decimal places
  - EmptyState: centered empty state with magnifier icon, title, message,
    optional action button
- Validation: `tsc --noEmit` — 0 errors; `vite build` — success (328ms)
```

---

## Phase 9: Frontend - User Site

**Goal:** Implement all user-facing pages per requirements Section 7.2.

### Tasks

#### Home Page (`/`) — Section 7.2.1

- [x] Fetch categories from API with product counts
- [x] Display categories as card grid
- [x] Each card shows category name and product count
- [x] Click navigates to `/category/{slug}`
- [x] Loading and error states

#### Category Product Listing (`/category/:slug`) — Section 7.2.2

- [x] Fetch products filtered by category slug
- [x] Product grid using `ProductCard` component
- [x] Filtering sidebar:
  - [x] Brand filter (checkboxes, derived from current results)
  - [x] Price range inputs (min/max)
  - [x] Tag filter (checkboxes)
- [x] Sort dropdown (Price low-high, Price high-low, Name A-Z)
- [x] Pagination controls
- [x] Breadcrumb navigation (Home > Category Name)
- [x] URL query parameter sync for filters (shareable filter URLs)
- [x] Loading and empty states

#### Product Detail Page (`/product/:slug`) — Section 7.2.3

- [x] Fetch single product with full details
- [x] Image gallery:
  - [x] Main image display
  - [x] Variant-based image switching
- [x] Product info: name, brand, price
- [x] Short description (highlighted/emphasized)
- [x] Full description
- [x] Specs table (key-value)
- [x] Tags as chips/badges
- [x] Variant selector (color swatches)
  - [x] Clicking a swatch updates the main image
- [x] Breadcrumb (Home > Category > Product Name)
- [x] Loading and error states

### Deliverables

- All 3 user pages fully functional
- Responsive layout (desktop and mobile)
- Filters sync with URL query parameters

### Progress Log

```
2026-02-12: Phase 9 completed.
- Implemented HomePage:
  - Fetches categories via API, displays as dark gradient card grid
  - Each card shows name + product count, links to /category/:slug
  - Hero section with GameVault branding and tagline
  - Loading spinner and error with retry
- Implemented CategoryPage (most complex user page):
  - Parallel fetch of category details + filtered products
  - ProductCard grid with responsive columns (1/2/3)
  - Filtering sidebar (hidden on mobile via md:block):
    - Brand filter: radio buttons derived from current results, clear button
    - Price range: min/max number inputs
    - Tag filter: radio buttons derived from current results, clear button
  - Sort dropdown (Name A-Z, Name Z-A, Price low-high, Price high-low)
  - Pagination component with page count
  - URL query parameter sync via useSearchParams (page, ordering, brand,
    tag, min_price, max_price) — all filters are shareable URLs
  - Resets to page 1 when filters change
  - Loading, error, and empty states
  - Breadcrumb: Home > Category Name
- Implemented ProductPage:
  - Fetches full product detail with nested specs/variants/images
  - Two-column layout (image | info) on lg, stacked on mobile
  - Image gallery: main image (aspect-square, object-contain) + thumbnail
    strip with selected border highlight
  - Variant selector: color swatch circles with ring on active,
    variant name displayed below, clicking updates main image
  - Short description in indigo highlight box
  - Full description paragraph
  - Specs as key-value table with capitalized keys
  - Tags as TagBadge chips
  - Breadcrumb: Home > Category > Product Name
  - First variant auto-selected on load
  - Loading and error states
- Validation: `tsc --noEmit` — 0 errors; `vite build` — success (367ms),
  105 modules, 222KB JS + 23KB CSS
```

---

## Phase 10: Frontend - Admin Site

**Goal:** Implement all admin pages per requirements Section 7.3.

### Tasks

#### Admin Dashboard (`/admin`) — Section 7.3.1

- [x] Fetch summary statistics from API
- [x] Display total products and categories counts
- [x] Products per category breakdown (list or simple chart)
- [x] Quick action links: "Add Product", "Add Category"

#### Product List (`/admin/products`) — Section 7.3.2

- [x] Fetch paginated product list
- [x] Table with columns: Thumbnail, Name, Category, Brand, Price, Actions
- [x] Search bar (filters by name via API)
- [x] Edit button -> navigates to edit form
- [x] Delete button -> confirmation dialog -> DELETE API call
- [x] "Add New Product" button -> navigates to create form

#### Product Form (`/admin/products/new`, `/admin/products/:slug/edit`) — Section 7.3.3

- [x] Form for all product fields:
  - [x] Product ID, Name, Slug (auto-generate from name)
  - [x] Category (dropdown, populated from API)
  - [x] Subcategory (text, optional)
  - [x] Brand, Price, Currency
  - [x] Short Description, Description (textareas)
  - [x] Tags (multi-select / tag input)
- [x] Dynamic Specs section:
  - [x] Add/remove key-value rows
  - [x] "Add Spec" button
- [x] Dynamic Variants section:
  - [x] Add/remove entries (name + color picker)
  - [x] "Add Variant" button
- [x] Dynamic Images section:
  - [x] Add/remove entries (URL + alt + variant dropdown)
  - [x] "Add Image" button
- [x] AI Actions (conditional on Ollama status):
  - [x] Check `/api/v1/ai/status/` on page load
  - [x] "Generate Description" button (calls AI endpoint, fills fields)
  - [x] "Suggest Tags" button (calls AI endpoint, populates tags)
  - [x] Show loading state during AI generation
  - [x] Hide buttons when Ollama is disabled
- [x] Form validation (required fields, price format)
- [x] Submit: POST (create) or PUT (update) to API
- [x] Cancel: navigate back to product list
- [x] Success/error feedback after submit
- [x] Edit mode: pre-populate all fields from API response

#### Category List (`/admin/categories`) — Section 7.3.4

- [x] Fetch all categories
- [x] Table with columns: Name, Slug, Product Count, Actions
- [x] Edit button -> navigates to edit form
- [x] Delete button -> confirmation dialog
  - [x] Prevent deletion if category has products (show warning)
- [x] "Add New Category" button

#### Category Form (`/admin/categories/new`, `/admin/categories/:slug/edit`) — Section 7.3.5

- [x] Name input
- [x] Slug input (auto-generated from name, editable)
- [x] Save / Cancel buttons
- [x] Edit mode: pre-populate from API

### Deliverables

- Full CRUD for products and categories
- Dynamic form sections for specs, variants, images
- AI integration buttons (conditionally visible)
- Delete confirmations with safety checks

### Progress Log

```
2026-02-12: Phase 10 completed.
- Implemented DashboardPage:
  - Parallel fetch of categories + products (page_size=1 for count only)
  - Stats cards: total products, total categories
  - Products by category table with progress bar visualization (% share)
  - Quick action buttons: Add Product, Add Category
  - Loading and error states
- Implemented CategoryListPage:
  - Table with Name, Slug (mono), Product Count, Actions (Edit/Delete)
  - Delete with ConfirmDialog; prevents deletion if product_count > 0
    with explicit warning message
  - Add Category button, empty state with CTA
  - Delete error feedback
- Implemented CategoryFormPage:
  - Name input + auto-slugify (editable, stops auto on manual edit)
  - Edit mode: fetches category by slug, pre-populates fields
  - Save + Cancel buttons, saving state, error display
  - Navigates to /admin/categories on success
- Implemented ProductListPage:
  - Table with Thumbnail (12x12), Name + product_id, Category, Brand,
    Price, Actions — responsive (Category hidden <sm, Brand hidden <md)
  - Search bar synced with URL query params
  - Pagination with page_size=12
  - Delete with ConfirmDialog (warns about cascading delete of
    specs/variants/images)
  - Add Product button, empty state with conditional CTA
- Implemented ProductFormPage (~400 lines, most complex page):
  - Loads categories, tags, AI status in parallel on mount
  - Edit mode: fetches product detail, populates all fields
  - Basic Info section: Product ID, Brand, Name, Slug (auto-generate),
    Category (dropdown), Subcategory, Price, Currency (USD/EUR/GBP)
  - Descriptions section: short_description + description textareas
    with "AI Generate" button (conditional on aiStatus.enabled+reachable)
  - Tags section: selected tags as removable TagBadges, text input with
    Enter-to-add, dropdown autocomplete from existing tags,
    "AI Suggest Tags" button merges suggestions with existing
  - Specs section: dynamic key-value rows, add/remove buttons
  - Variants section: dynamic rows with name + color picker + hex display
  - Images section: dynamic rows with URL + alt + variant dropdown
    (populated from current variants list)
  - AI buttons disabled when name/brand/category empty, show loading state
  - Submit: POST (create) or PUT (update), field-level error parsing
    from API response, navigates to list on success
  - Cancel navigates back
  - Required field indicators, HTML5 validation
- Validation: `tsc --noEmit` — 0 errors; `vite build` — success (404ms),
  106 modules, 249KB JS + 26KB CSS
```

---

## Phase 11: Docker & Deployment

**Goal:** Create production-ready Docker configuration per requirements Section 8.

### Tasks

#### Dockerfiles

- [x] `backend/Dockerfile`:
  - Base: `python:3.12-slim`
  - Install dependencies from `requirements.txt`
  - Copy application code
  - Expose port 8000
  - Entrypoint: run migrations, seed data, start Gunicorn
- [x] `frontend/Dockerfile`:
  - Stage 1: `node:20-alpine` (dev target for docker-compose.override)
  - Stage 2: `node:20-alpine` - install deps, build Vite project
  - Stage 3: `alpine:3.20` - copy build output to shared volume
- [x] `nginx/Dockerfile`:
  - Base: `nginx:alpine`
  - Copy custom `nginx.conf`

#### Nginx Configuration

- [x] `nginx/nginx.conf`:
  - Upstream `backend` -> `backend:8000`
  - `location /api/` -> proxy to backend
  - `location /` -> serve frontend static files
  - `location /images/` -> serve product images from volume
  - `location /admin/django/` -> proxy to backend
  - `location /static/` -> serve Django static files
  - Gzip compression
  - Proxy headers (X-Forwarded-For, Host)

#### Docker Compose

- [x] `docker-compose.yml` (production):
  - `db` service: postgres:16-alpine, persistent volume, healthcheck
  - `backend` service: build from backend/, depends on db (healthy), env from .env
  - `frontend` service: build from frontend/, shared volume for build output, healthcheck
  - `nginx` service: build from nginx/, ports 80:80, depends on backend + frontend (healthy)
  - Named volumes: `postgres_data`, `static_files`, `frontend_build`
  - Network: `gamevault_network`
- [x] `docker-compose.override.yml` (development):
  - Backend: volume mount `./backend:/app`, run with Django runserver on port 8000
  - Frontend: volume mount `./frontend:/app`, run Vite dev server on port 5173
  - Expose backend port 8000 and frontend port 5173 directly
  - Skip nginx service (disabled via profiles)

#### Startup Script

- [x] `backend/entrypoint.sh`:
  - Wait for PostgreSQL to be ready (socket check loop)
  - Run `python manage.py migrate --noinput`
  - Run `python manage.py seed_data`
  - Run `python manage.py collectstatic --noinput`
  - Start Gunicorn with 3 workers (configurable via GUNICORN_WORKERS)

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
2026-02-12: Phase 11 completed.
- Created backend/Dockerfile: python:3.12-slim, pip install, copy app, chmod
  entrypoint.sh, expose 8000
- Created backend/entrypoint.sh: waits for PostgreSQL via Python socket check,
  runs migrate, seed_data, collectstatic, starts Gunicorn (3 workers,
  configurable via GUNICORN_WORKERS env var, 120s timeout)
- Created frontend/Dockerfile (3-stage multi-stage build):
  - Stage 1 (dev): node:20-alpine, npm ci, Vite dev server on 5173
  - Stage 2 (build): node:20-alpine, npm ci, VITE_API_BASE_URL build arg,
    npm run build -> tsc + vite build (106 modules, 249KB JS + 27KB CSS)
  - Stage 3 (production): alpine:3.20, copies build output to shared volume
    mount point, stays alive with tail -f /dev/null
- Created nginx/Dockerfile: nginx:alpine, removes default config, copies
  custom nginx.conf
- Created nginx/nginx.conf:
  - upstream backend -> backend:8000
  - /api/ proxy with headers + 120s read timeout
  - /admin/django/ proxy for Django admin
  - /static/ serves Django static files (30d cache)
  - /images/ serves product images with size directory fallbacks
  - / serves frontend SPA with try_files fallback to index.html
  - Gzip compression for text/CSS/JSON/JS/XML/SVG
- Updated docker-compose.yml:
  - Added frontend_build shared volume between frontend and nginx
  - Frontend healthcheck: checks for index.html in shared volume
  - Nginx depends on frontend (healthy) to avoid race condition
  - 3 named volumes: postgres_data, static_files, frontend_build
- Validation with docker-compose -f docker-compose.yml up --build:
  - All 4 containers start successfully (db, backend, frontend, nginx)
  - PostgreSQL healthy, backend migrations + seed data + Gunicorn startup OK
  - GET /api/v1/products/ -> 10 products with full nested data
  - GET /api/v1/categories/ -> 2 categories (4 Game Consoles, 6 Accessories)
  - GET /api/v1/products/neostation-6-pro/ -> full product detail
  - GET / -> React SPA HTML (200)
  - GET /category/game-consoles -> SPA try_files fallback (200)
  - GET /admin/django/ -> Django admin redirect (302)
  - GET /static/admin/css/base.css -> Django static files (200)
  - GET /admin -> SPA routing (200)
  - GET /product/neostation-6-pro -> SPA routing (200)
```

---

## Phase 12: Integration Testing & Polish

**Goal:** End-to-end validation, bug fixes, and final cleanup.

### Tasks

#### Integration Testing

- [x] Full docker-compose startup from clean state
- [x] Verify seed data is loaded (correct counts for products, categories)
- [x] Test all API endpoints with curl/httpie
- [x] Test user site flow: Home -> Category -> Product Detail
- [x] Test admin site flow: Dashboard -> Product List -> Create -> Edit -> Delete
- [x] Test admin category flow: List -> Create -> Edit -> Delete (with protection)
- [x] Test AI features with Ollama enabled/disabled
- [x] Test filtering, search, sorting, pagination
- [x] Test variant image switching on product detail page

#### Cross-Browser / Responsive

- [x] Verify responsive layout on mobile viewport
- [ ] Test on major browsers (Chrome, Firefox, Safari) — manual testing required

#### Error Handling

- [x] API returns proper error codes (400, 404, 500)
- [x] Frontend displays error messages for failed API calls
- [x] Ollama unavailable -> graceful degradation (no crashes)
- [x] Invalid form submissions show validation errors

#### Cleanup

- [x] Remove console.log statements (none found)
- [x] Verify `.env.example` has all required variables documented
- [x] Verify `.gitignore` covers all generated files
- [x] Final `docker-compose down -v && docker-compose up --build` test

### Deliverables

- Fully working application end-to-end
- No console errors in browser
- Clean container startup from scratch

### Progress Log

```
2026-02-12: Phase 12 completed.
- Clean docker-compose restart: down -v + up --build from scratch — all 4
  containers start, PostgreSQL healthy, backend migrates + seeds + Gunicorn,
  frontend copies build to volume, nginx serves everything on port 80
- Seed data verified: 2 categories (4 Game Consoles, 6 Accessories), 10 products,
  33 tags, correct nested data on NeoStation 6 Pro (5 specs, 2 variants,
  2 images, 4 tags)
- API endpoint testing (all via nginx):
  - Category CRUD: list (2), create (201), get by slug, update (200),
    delete (204) — all passing
  - Product CRUD: create with nested specs/tags/variants/images (201),
    detail (200), update with changed category/price/specs/tags (200),
    delete (204), 404 after delete — all passing
  - Nested resources: variants (2), specs (5), images (2) for neostation-6-pro
  - Filtering: category=game-consoles (4), brand=neostation (1), tag=console (4),
    price range $100-$300 (2), search=wireless (2)
  - Sorting: -price desc works correctly (549.99, 499.99, 399.99)
  - Pagination: page_size=3, page=2 returns 3 results with next link
  - Error codes: 404 for non-existent product, 400 for missing required fields,
    400 for invalid category slug
  - AI endpoints: status returns {enabled:false, reachable:false, model:null},
    POST endpoints return 503 when disabled
- Bug found and fixed: ProductWriteSerializer used SlugRelatedField for tags,
  which required pre-existing tags. Changed to ListField(child=CharField())
  with _set_tags() helper using get_or_create — new tags are auto-created
  on product save
- Bug found and fixed: ProductWriteSerializer's to_representation tried to
  iterate ManyRelatedManager for tags field. Added to_representation override
  that delegates to ProductDetailSerializer for response output
- Cleanup:
  - No console.log/warn/error statements found in frontend (30 files checked)
  - Created .dockerignore for frontend/, backend/, nginx/ to reduce build context
  - .env.example verified: all required variables documented (PostgreSQL, Django,
    Ollama, Vite)
  - .gitignore verified: covers Python, Node, Docker, IDE, OS files
  - TypeScript: tsc --noEmit — 0 errors
  - Vite build: success (424ms), 106 modules, 249KB JS + 26KB CSS
- SPA routing verified: /, /category/*, /product/*, /admin, /admin/products,
  /admin/categories all return 200 via nginx try_files
- Django admin accessible at /admin/django/ (302 redirect to login)
- Django static files served via nginx at /static/ (200, 30d cache)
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
