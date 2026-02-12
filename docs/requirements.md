# GameVault Product Listing Application - System Requirements

## 1. Project Overview

**Project Name:** GameVault Product Listing Application
**Company:** GameVault (Game Hardware Company)
**Purpose:** A full-stack product listing application that allows administrators to manage game hardware products and enables users to browse categories and products through a public-facing storefront.

**Repository Structure:** Monorepo
**Deployment:** Docker Compose (ready to deploy)

---

## 2. Technology Stack

| Layer         | Technology                          |
| ------------- | ----------------------------------- |
| Backend       | Python 3.12+, Django 5.x, Django REST Framework |
| Frontend      | React 18+, TypeScript, Vite         |
| Database      | PostgreSQL 16                       |
| AI Integration| Ollama (external, configured via environment variables) |
| Containerization | Docker, Docker Compose           |
| API Protocol  | REST (JSON)                         |

---

## 3. Repository Structure

```
gamevault-product-listing/
├── docker-compose.yml
├── .env.example
├── README.md
├── docs/
│   ├── requirements.md
│   └── mock-products.json
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── manage.py
│   ├── config/                    # Django project settings
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── products/                  # Products app
│       ├── __init__.py
│       ├── models.py
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       ├── admin.py
│       └── management/
│           └── commands/
│               └── seed_data.py   # Seed from mock-products.json
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/                   # API client layer
│       ├── components/            # Shared components
│       ├── pages/
│       │   ├── admin/             # Admin site pages
│       │   └── user/              # User site pages
│       ├── types/                 # TypeScript type definitions
│       └── styles/                # Global styles
└── nginx/
    ├── Dockerfile
    └── nginx.conf                 # Reverse proxy configuration
```

---

## 4. Data Model

Derived from `/docs/mock-products.json`. The database schema uses relational normalization.

### 4.1 Category

| Field       | Type         | Constraints               |
| ----------- | ------------ | ------------------------- |
| id          | AutoField    | Primary Key               |
| name        | CharField    | max_length=100, unique     |
| slug        | SlugField    | max_length=120, unique     |
| created_at  | DateTimeField| auto_now_add              |
| updated_at  | DateTimeField| auto_now                  |

### 4.2 Product

| Field             | Type           | Constraints                         |
| ----------------- | -------------- | ----------------------------------- |
| id                | AutoField      | Primary Key                         |
| product_id        | CharField      | max_length=20, unique (e.g. "gc-001") |
| name              | CharField      | max_length=200                      |
| slug              | SlugField      | max_length=220, unique              |
| category          | ForeignKey     | -> Category, on_delete=CASCADE      |
| brand             | CharField      | max_length=100                      |
| price             | DecimalField   | max_digits=10, decimal_places=2     |
| currency          | CharField      | max_length=3, default="USD"         |
| short_description | TextField      |                                     |
| description       | TextField      |                                     |
| subcategory       | CharField      | max_length=100, blank=True, null=True |
| created_at        | DateTimeField  | auto_now_add                        |
| updated_at        | DateTimeField  | auto_now                            |

### 4.3 ProductSpec

| Field   | Type        | Constraints                          |
| ------- | ----------- | ------------------------------------ |
| id      | AutoField   | Primary Key                          |
| product | ForeignKey  | -> Product, on_delete=CASCADE, related_name="specs" |
| key     | CharField   | max_length=100                       |
| value   | CharField   | max_length=500                       |

**Unique constraint:** (product, key)

### 4.4 ProductTag

| Field   | Type        | Constraints                          |
| ------- | ----------- | ------------------------------------ |
| id      | AutoField   | Primary Key                          |
| name    | CharField   | max_length=50, unique                |
| slug    | SlugField   | max_length=60, unique                |

**Relationship:** ManyToMany with Product (through Django's auto-generated join table)

### 4.5 ProductVariant

| Field   | Type        | Constraints                          |
| ------- | ----------- | ------------------------------------ |
| id      | AutoField   | Primary Key                          |
| product | ForeignKey  | -> Product, on_delete=CASCADE, related_name="variants" |
| name    | CharField   | max_length=100                       |
| color   | CharField   | max_length=7 (hex color code)        |

### 4.6 ProductImage

| Field   | Type        | Constraints                          |
| ------- | ----------- | ------------------------------------ |
| id      | AutoField   | Primary Key                          |
| product | ForeignKey  | -> Product, on_delete=CASCADE, related_name="images" |
| variant | ForeignKey  | -> ProductVariant, on_delete=SET_NULL, null=True, blank=True, related_name="images" |
| url     | CharField   | max_length=500                       |
| alt     | CharField   | max_length=300                       |

### 4.7 Entity Relationship Diagram

```
Category (1) ──────< (N) Product
Product  (1) ──────< (N) ProductSpec
Product  (N) >─────< (N) ProductTag
Product  (1) ──────< (N) ProductVariant
Product  (1) ──────< (N) ProductImage
ProductVariant (1) ──< (N) ProductImage (optional FK)
```

---

## 5. Backend API Specification

### 5.1 Base URL

```
/api/v1/
```

### 5.2 Endpoints

#### Categories

| Method | Endpoint                  | Description               |
| ------ | ------------------------- | ------------------------- |
| GET    | /api/v1/categories/       | List all categories       |
| POST   | /api/v1/categories/       | Create a category         |
| GET    | /api/v1/categories/{slug}/| Retrieve a category       |
| PUT    | /api/v1/categories/{slug}/| Update a category         |
| DELETE | /api/v1/categories/{slug}/| Delete a category         |

#### Products

| Method | Endpoint                          | Description                          |
| ------ | --------------------------------- | ------------------------------------ |
| GET    | /api/v1/products/                 | List all products (supports filters) |
| POST   | /api/v1/products/                 | Create a product                     |
| GET    | /api/v1/products/{slug}/          | Retrieve product with full details   |
| PUT    | /api/v1/products/{slug}/          | Update a product                     |
| PATCH  | /api/v1/products/{slug}/          | Partial update a product             |
| DELETE | /api/v1/products/{slug}/          | Delete a product                     |

#### Product Nested Resources

| Method | Endpoint                                    | Description               |
| ------ | ------------------------------------------- | ------------------------- |
| GET    | /api/v1/products/{slug}/variants/           | List variants for product |
| POST   | /api/v1/products/{slug}/variants/           | Add variant to product    |
| PUT    | /api/v1/products/{slug}/variants/{id}/      | Update a variant          |
| DELETE | /api/v1/products/{slug}/variants/{id}/      | Delete a variant          |
| GET    | /api/v1/products/{slug}/images/             | List images for product   |
| POST   | /api/v1/products/{slug}/images/             | Add image to product      |
| PUT    | /api/v1/products/{slug}/images/{id}/        | Update an image           |
| DELETE | /api/v1/products/{slug}/images/{id}/        | Delete an image           |
| GET    | /api/v1/products/{slug}/specs/              | List specs for product    |
| POST   | /api/v1/products/{slug}/specs/              | Add spec to product       |
| PUT    | /api/v1/products/{slug}/specs/{id}/         | Update a spec             |
| DELETE | /api/v1/products/{slug}/specs/{id}/         | Delete a spec             |

#### Tags

| Method | Endpoint              | Description         |
| ------ | --------------------- | ------------------- |
| GET    | /api/v1/tags/         | List all tags       |
| POST   | /api/v1/tags/         | Create a tag        |
| DELETE | /api/v1/tags/{slug}/  | Delete a tag        |

#### Product Listing Filters (query parameters on GET /api/v1/products/)

| Parameter  | Type   | Description                          |
| ---------- | ------ | ------------------------------------ |
| category   | string | Filter by category slug              |
| brand      | string | Filter by brand name                 |
| tag        | string | Filter by tag slug                   |
| min_price  | number | Minimum price                        |
| max_price  | number | Maximum price                        |
| search     | string | Full-text search on name, description|
| ordering   | string | Sort field (e.g. `price`, `-price`, `name`) |
| page       | int    | Page number (pagination)             |
| page_size  | int    | Items per page (default: 12, max: 100) |

### 5.3 Response Format

All responses follow a consistent JSON structure:

**List Response:**
```json
{
  "count": 10,
  "next": "/api/v1/products/?page=2",
  "previous": null,
  "results": [...]
}
```

**Detail Response:**
```json
{
  "id": 1,
  "product_id": "gc-001",
  "name": "NeoStation 6 Pro",
  "slug": "neostation-6-pro",
  "category": {
    "id": 1,
    "name": "Game Consoles",
    "slug": "game-consoles"
  },
  "brand": "NeoStation",
  "price": "549.99",
  "currency": "USD",
  "short_description": "...",
  "description": "...",
  "subcategory": null,
  "tags": ["console", "next-gen", "4k", "VR-ready"],
  "specs": [
    { "id": 1, "key": "processor", "value": "Custom 12-core Zen 5" }
  ],
  "variants": [
    { "id": 1, "name": "Midnight Black", "color": "#1a1a2e" }
  ],
  "images": [
    { "id": 1, "url": "/images/neostation-6-pro_midnight-black.png", "alt": "...", "variant": 1 }
  ]
}
```

### 5.4 Authentication & Authorization

**None.** The application does not implement any authentication or authorization. All endpoints are publicly accessible. This is intentional to focus on core functionality demonstration.

---

## 6. Ollama AI Integration

### 6.1 Overview

The application integrates with an external Ollama instance for AI-powered product description generation. Ollama is **not** deployed as part of the docker-compose stack. It is accessed via configurable environment variables.

### 6.2 Configuration (Environment Variables)

| Variable            | Description                        | Default                   |
| ------------------- | ---------------------------------- | ------------------------- |
| OLLAMA_BASE_URL     | Ollama API base URL                | http://localhost:11434    |
| OLLAMA_MODEL        | Model name to use                  | llama3.2                  |
| OLLAMA_ENABLED      | Enable/disable AI features         | false                     |
| OLLAMA_TIMEOUT      | Request timeout in seconds         | 30                        |

### 6.3 AI Features

#### Generate Product Description

- **Trigger:** Admin clicks "Generate Description" button when creating/editing a product
- **Input:** Product name, brand, category, specs, tags
- **Output:** AI-generated `short_description` and `description`
- **API Endpoint:** `POST /api/v1/ai/generate-description/`
- **Behavior when disabled:** Button is hidden or disabled; endpoint returns 503 Service Unavailable

#### Generate Product Tags

- **Trigger:** Admin clicks "Suggest Tags" button when creating/editing a product
- **Input:** Product name, brand, category, description
- **Output:** List of suggested tags
- **API Endpoint:** `POST /api/v1/ai/suggest-tags/`
- **Behavior when disabled:** Button is hidden or disabled; endpoint returns 503 Service Unavailable

---

## 7. Frontend Specification

The frontend is a single React application with two distinct site sections accessible via routing.

### 7.1 Routing Structure

```
/                           -> User Site: Home / Category listing
/category/{slug}            -> User Site: Product listing by category
/product/{slug}             -> User Site: Product detail page
/admin                      -> Admin Site: Dashboard
/admin/products             -> Admin Site: Product list
/admin/products/new         -> Admin Site: Create product
/admin/products/{slug}/edit -> Admin Site: Edit product
/admin/categories           -> Admin Site: Category list
/admin/categories/new       -> Admin Site: Create category
/admin/categories/{slug}/edit -> Admin Site: Edit category
```

### 7.2 User Site

#### 7.2.1 Home Page (`/`)

- Application header with GameVault branding
- List of all categories displayed as cards/tiles
- Each category card shows: name and product count
- Clicking a category navigates to the category product listing

#### 7.2.2 Category Product Listing (`/category/{slug}`)

- Breadcrumb navigation (Home > Category Name)
- Category name as page title
- Grid of product cards
- Each product card displays:
  - Product primary image
  - Product name
  - Brand
  - Price
  - Short description
- Filtering sidebar:
  - Brand filter (checkboxes)
  - Price range (min/max inputs)
  - Tag filter (checkboxes)
- Sort dropdown (Price low-high, Price high-low, Name A-Z)
- Pagination controls

#### 7.2.3 Product Detail Page (`/product/{slug}`)

- Breadcrumb navigation (Home > Category > Product Name)
- Image gallery with variant-based image switching
- Product name, brand, price
- Short description (highlighted)
- Full description
- Specs displayed as a key-value table
- Tags displayed as chips/badges
- Variant selector (color swatches that update the displayed image)

### 7.3 Admin Site

#### 7.3.1 Admin Dashboard (`/admin`)

- Summary statistics:
  - Total products count
  - Total categories count
  - Products per category (bar chart or simple list)
- Quick action links to create product / create category

#### 7.3.2 Product List (`/admin/products`)

- Table view of all products
- Columns: Image (thumbnail), Name, Category, Brand, Price, Actions
- Actions per row: Edit, Delete (with confirmation dialog)
- Search bar (filters by name)
- "Add New Product" button

#### 7.3.3 Product Create/Edit Form (`/admin/products/new`, `/admin/products/{slug}/edit`)

- Form fields:
  - Product ID (text input, e.g. "gc-005")
  - Name (text input)
  - Slug (auto-generated from name, editable)
  - Category (dropdown select)
  - Subcategory (text input, optional)
  - Brand (text input)
  - Price (number input)
  - Currency (dropdown, default USD)
  - Short Description (textarea)
  - Description (textarea)
  - Tags (multi-select / tag input)
- **AI Actions** (visible only when Ollama is enabled):
  - "Generate Description" button -> fills short_description and description
  - "Suggest Tags" button -> populates tag suggestions
- **Specs Section:**
  - Dynamic key-value pair form (add/remove rows)
  - Each row: Key (text input) + Value (text input) + Remove button
  - "Add Spec" button
- **Variants Section:**
  - Dynamic list of variant entries
  - Each entry: Name (text input) + Color (color picker) + Remove button
  - "Add Variant" button
- **Images Section:**
  - Dynamic list of image entries
  - Each entry: URL (text input) + Alt text (text input) + Variant (dropdown, optional) + Remove button
  - "Add Image" button
- Form actions: Save, Cancel

#### 7.3.4 Category List (`/admin/categories`)

- Table view of all categories
- Columns: Name, Slug, Product Count, Actions
- Actions per row: Edit, Delete (with confirmation; prevent if products exist)
- "Add New Category" button

#### 7.3.5 Category Create/Edit Form (`/admin/categories/new`, `/admin/categories/{slug}/edit`)

- Form fields:
  - Name (text input)
  - Slug (auto-generated from name, editable)
- Form actions: Save, Cancel

---

## 8. Docker Compose Architecture

### 8.1 Services

```yaml
services:
  db:         # PostgreSQL 16
  backend:    # Django application (Gunicorn)
  frontend:   # React build served by Nginx (or Node dev server)
  nginx:      # Reverse proxy
```

### 8.2 Service Details

#### db (PostgreSQL)

- Image: `postgres:16-alpine`
- Volume: persistent data volume for `/var/lib/postgresql/data`
- Environment variables for credentials from `.env`

#### backend (Django)

- Custom Dockerfile (Python 3.12 slim)
- Runs with Gunicorn on port 8000
- Depends on: `db`
- Runs migrations and seed data on startup
- Environment variables: database connection, Ollama config, Django settings

#### frontend (React)

- Custom Dockerfile (multi-stage: Node 20 build + Nginx serve)
- Build-time environment variable for API base URL
- Served as static files via Nginx

#### nginx (Reverse Proxy)

- Routes `/api/` -> backend:8000
- Routes `/` -> frontend static files
- Routes `/images/` -> serves product images (static volume)
- Exposed port: 80

### 8.3 Environment Variables (.env)

```env
# PostgreSQL
POSTGRES_DB=gamevault
POSTGRES_USER=gamevault
POSTGRES_PASSWORD=gamevault_dev_password
POSTGRES_HOST=db
POSTGRES_PORT=5432

# Django
DJANGO_SECRET_KEY=change-me-in-production
DJANGO_DEBUG=true
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

# Ollama (external - not deployed in docker-compose)
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3.2
OLLAMA_ENABLED=false
OLLAMA_TIMEOUT=30

# Frontend
VITE_API_BASE_URL=/api/v1
```

### 8.4 Volumes

- `postgres_data`: Persistent PostgreSQL data
- `static_files`: Django collected static files
- `product_images`: Shared volume for product images

### 8.5 Networks

- `gamevault_network`: Internal bridge network connecting all services

---

## 9. Seed Data

A Django management command `seed_data` will:

1. Read `/docs/mock-products.json`
2. Create categories from the `meta.categories` array
3. Create products with all related data (specs, tags, variants, images)
4. Be idempotent (safe to run multiple times; uses `get_or_create`)
5. Be triggered automatically on container startup (after migrations)

---

## 10. Non-Functional Requirements

### 10.1 Development Experience

- Hot reload for both backend (Django runserver) and frontend (Vite HMR) in development mode
- Docker Compose override file (`docker-compose.override.yml`) for development with volume mounts
- CORS configured for local development

### 10.2 Code Quality

- Backend: Django best practices, DRF serializer validation
- Frontend: TypeScript strict mode, ESLint configuration
- API error responses with meaningful messages

### 10.3 Performance

- Pagination on all list endpoints (default page size: 12)
- Database indexes on slug fields and foreign keys
- Optimized queries using `select_related` and `prefetch_related`

### 10.4 Constraints

- No authentication/authorization implementation
- No payment processing
- No user accounts or sessions
- Ollama is external; application must gracefully handle its unavailability
- Product images are referenced by URL path (not uploaded through the app)
