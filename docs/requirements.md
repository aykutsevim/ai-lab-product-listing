# GameVault Product Listing Application - Requirements Specification

## 1. Project Overview

**Project Name:** GameVault Product Listing Application
**Version:** 1.0
**Last Updated:** 2026-02-11

### 1.1 Purpose
A product listing web application for GameVault, a game hardware producer company, to showcase their gaming consoles and accessories. The system consists of two main interfaces:
- **User Site**: Public-facing product catalog for browsing products and categories
- **Admin Site**: Management interface for defining and maintaining product information

### 1.2 Scope
This application provides product information display and management capabilities without e-commerce functionality (no cart, checkout, or inventory management).

## 2. Technology Stack

### 2.1 Backend
- **Framework:** .NET 10 (latest .NET Core)
- **API Type:** RESTful Web API
- **Database:** PostgreSQL 16
- **ORM:** Entity Framework Core 10
- **API Documentation:** Swagger/OpenAPI

### 2.2 Frontend
- **Framework:** React 18+
- **Language:** TypeScript
- **Build Tool:** Vite
- **State Management:** React Query (TanStack Query)
- **Routing:** React Router v6
- **UI Framework:** Tailwind CSS
- **HTTP Client:** Axios

### 2.3 Infrastructure
- **Repository Structure:** Monorepo
- **Containerization:** Docker
- **Orchestration:** Docker Compose
- **AI Integration:** Ollama (configured via environment variables, not deployed in compose)

### 2.4 Development Tools
- **Version Control:** Git
- **API Testing:** Swagger UI (built-in)
- **Code Quality:** ESLint, Prettier (frontend), StyleCop (backend)

## 3. Architecture

### 3.1 Repository Structure
```
ai-lab-product-listing/
├── backend/
│   ├── GameVault.API/
│   ├── GameVault.Core/
│   ├── GameVault.Infrastructure/
│   └── Dockerfile
├── frontend/
│   ├── admin/
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── user/
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── package.json
├── docs/
│   └── mock-products.json
├── docker-compose.yml
├── .env.example
└── README.md
```

### 3.2 System Components

#### Backend API
- RESTful API endpoints for product and category management
- Entity Framework Core for data access
- PostgreSQL database for persistence
- Ollama integration for AI-powered features (product descriptions, recommendations)

#### Admin Frontend
- Product CRUD operations
- Category management
- Product variant management
- Image upload and management
- Specifications editor

#### User Frontend
- Product listing with filtering and search
- Category browsing
- Product detail view
- Responsive design for mobile and desktop

## 4. Data Model

### 4.1 Database Schema

#### Category Entity
```
Categories
- Id (Guid, PK)
- Slug (string, unique, indexed)
- Name (string, required)
- Count (int, computed)
- CreatedAt (DateTime)
- UpdatedAt (DateTime)
```

#### Product Entity
```
Products
- Id (Guid, PK)
- ProductId (string, unique, indexed) // e.g., "gc-001"
- Name (string, required)
- Slug (string, unique, indexed)
- CategoryId (Guid, FK -> Categories)
- SubCategory (string, nullable)
- Brand (string, required)
- Price (decimal, required)
- Currency (string, default: "USD")
- ShortDescription (string, required)
- Description (string, required)
- CreatedAt (DateTime)
- UpdatedAt (DateTime)
```

#### ProductTag Entity
```
ProductTags
- Id (Guid, PK)
- ProductId (Guid, FK -> Products)
- Tag (string, indexed)
```

#### ProductSpec Entity
```
ProductSpecs
- Id (Guid, PK)
- ProductId (Guid, FK -> Products)
- Key (string, required)
- Value (string, required)
```

#### ProductVariant Entity
```
ProductVariants
- Id (Guid, PK)
- ProductId (Guid, FK -> Products)
- Name (string, required)
- Color (string, hex color code)
- ImageUrl (string, required)
- SortOrder (int)
```

#### ProductImage Entity
```
ProductImages
- Id (Guid, PK)
- ProductId (Guid, FK -> Products)
- Url (string, required)
- Alt (string, required)
- Variant (string, nullable)
- IsPrimary (bool, default: false)
- SortOrder (int)
```

### 4.2 Relationships
- Category → Products (One-to-Many)
- Product → ProductTags (One-to-Many)
- Product → ProductSpecs (One-to-Many)
- Product → ProductVariants (One-to-Many)
- Product → ProductImages (One-to-Many)

## 5. API Specifications

### 5.1 Base URL
- Development: `http://localhost:5000/api`
- Production: Configurable via environment

### 5.2 Endpoints

#### Categories
- `GET /api/categories` - List all categories with product counts
- `GET /api/categories/{slug}` - Get category by slug
- `POST /api/categories` - Create new category (Admin)
- `PUT /api/categories/{id}` - Update category (Admin)
- `DELETE /api/categories/{id}` - Delete category (Admin)

#### Products
- `GET /api/products` - List products with filtering, pagination, and search
  - Query params: `category`, `tag`, `search`, `page`, `pageSize`, `sortBy`
- `GET /api/products/{slug}` - Get product details by slug
- `GET /api/products/{id}` - Get product by ID (Admin)
- `POST /api/products` - Create new product (Admin)
- `PUT /api/products/{id}` - Update product (Admin)
- `DELETE /api/products/{id}` - Delete product (Admin)

#### Product Variants
- `POST /api/products/{productId}/variants` - Add variant (Admin)
- `PUT /api/products/{productId}/variants/{id}` - Update variant (Admin)
- `DELETE /api/products/{productId}/variants/{id}` - Delete variant (Admin)

#### Product Images
- `POST /api/products/{productId}/images` - Upload image (Admin)
- `PUT /api/products/{productId}/images/{id}` - Update image metadata (Admin)
- `DELETE /api/products/{productId}/images/{id}` - Delete image (Admin)

#### Meta
- `GET /api/meta` - Get metadata (total products, categories summary)

#### Ollama Integration
- `POST /api/ai/generate-description` - Generate product description
- `POST /api/ai/enhance-specs` - Enhance product specifications
- `GET /api/ai/recommendations/{productId}` - Get product recommendations

### 5.3 Response Format
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful",
  "errors": []
}
```

### 5.4 Error Handling
```json
{
  "success": false,
  "data": null,
  "message": "Validation failed",
  "errors": [
    {
      "field": "Name",
      "message": "Product name is required"
    }
  ]
}
```

## 6. Frontend Requirements

### 6.1 User Site Features

#### Home Page
- Hero section with featured products
- Category grid/list
- Latest products section
- Responsive design

#### Category Page
- Product grid view
- Filter by tags
- Search functionality
- Sort options (price, name, newest)
- Pagination

#### Product Detail Page
- Product images gallery with variant selector
- Product information (name, brand, price, description)
- Specifications table
- Variant selector (color options)
- Related products section
- Breadcrumb navigation

#### Navigation
- Header with logo and category menu
- Search bar
- Mobile-responsive hamburger menu

### 6.2 Admin Site Features

#### Dashboard
- Total products count
- Products by category breakdown
- Recent products list
- Quick actions (Add Product, Add Category)

#### Products Management
- Products list table with search and filters
- Add new product form with:
  - Basic information (name, slug, brand, category, price)
  - Descriptions (short and full)
  - Specifications (dynamic key-value pairs)
  - Tags (multi-select or comma-separated)
  - Variants (color picker, image upload)
  - Images (multiple upload with alt text)
- Edit product (same form as add)
- Delete product with confirmation
- Duplicate product feature

#### Category Management
- Categories list
- Add/Edit category form
- Delete category (with validation if products exist)

#### AI Assistant Features
- Generate product description button (uses Ollama)
- Enhance specifications button (uses Ollama)
- Suggested tags based on product info

### 6.3 UI/UX Requirements
- Modern, clean design inspired by gaming hardware aesthetics
- Dark/light theme support
- Loading states for all async operations
- Toast notifications for success/error messages
- Form validation with clear error messages
- Confirmation dialogs for destructive actions
- Optimistic UI updates where appropriate
- Accessibility compliance (WCAG 2.1 AA)

## 7. Docker Configuration

### 7.1 Services

#### docker-compose.yml Structure
```yaml
services:
  postgres:
    - PostgreSQL 16
    - Persistent volume for data
    - Health checks

  backend:
    - .NET 10 API
    - Depends on postgres
    - Environment variables for DB connection
    - Exposed port: 5000

  admin-frontend:
    - React admin app
    - Nginx for serving
    - Exposed port: 3000

  user-frontend:
    - React user app
    - Nginx for serving
    - Exposed port: 3001
```

### 7.2 Environment Variables

#### Backend (.env)
```
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_NAME=gamevault
DATABASE_USER=gamevault_user
DATABASE_PASSWORD=secure_password
ASPNETCORE_ENVIRONMENT=Development
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama2
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

#### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=GameVault
```

### 7.3 Volume Mounts
- PostgreSQL data persistence
- Backend logs (optional)
- Uploaded images storage (shared volume or S3-compatible storage)

## 8. Ollama Integration

### 8.1 Integration Approach
- Ollama runs externally (not in docker-compose)
- Backend communicates via HTTP API
- Configurable base URL and model via environment variables

### 8.2 Use Cases
1. **Product Description Generation**
   - Input: Product name, brand, key specs
   - Output: Marketing-friendly product description

2. **Specifications Enhancement**
   - Input: Raw specifications
   - Output: User-friendly formatted specifications

3. **Product Recommendations**
   - Input: Current product details
   - Output: List of related product IDs with relevance scores

### 8.3 Fallback Behavior
- If Ollama is unavailable, AI features are disabled gracefully
- Manual entry remains functional
- Clear messaging to admin users about AI feature status

## 9. Non-Functional Requirements

### 9.1 Performance
- API response time: < 500ms for 95th percentile
- Page load time: < 3 seconds (First Contentful Paint)
- Support for 100+ products without pagination issues
- Image optimization for web delivery

### 9.2 Scalability
- Database indexing on slug, category, and tag fields
- API pagination for large datasets
- Image CDN support (future enhancement)

### 9.3 Security
- Input validation on all API endpoints
- SQL injection prevention via parameterized queries (EF Core)
- XSS prevention via React's built-in escaping
- CORS configuration for frontend origins
- Environment-based configuration (no hardcoded secrets)

### 9.4 Reliability
- Database connection retry logic
- Graceful error handling with user-friendly messages
- API health check endpoint
- Docker health checks for all services

### 9.5 Maintainability
- Clean architecture in backend (separation of concerns)
- Component-based frontend architecture
- Comprehensive code comments
- README with setup instructions
- API documentation via Swagger

## 10. Testing Requirements

### 10.1 Backend Testing
- Unit tests for business logic (Core layer)
- Integration tests for API endpoints
- Repository pattern for testability
- Test coverage target: > 70%

### 10.2 Frontend Testing
- Component tests with React Testing Library
- E2E tests for critical user flows (optional)
- Manual testing checklist for releases

## 11. Deployment

### 11.1 Local Development
```bash
# Clone repository
git clone <repo-url>

# Copy environment files
cp .env.example .env

# Start all services
docker-compose up --build

# Access applications
# User Site: http://localhost:3001
# Admin Site: http://localhost:3000
# API: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

### 11.2 Database Initialization
- Seed data from `/docs/mock-products.json`
- Migration script for initial schema
- Run migrations on container startup

### 11.3 Production Considerations
- Environment-specific docker-compose files
- Reverse proxy (nginx) for SSL termination
- Database backups strategy
- Monitoring and logging (future enhancement)

## 12. Future Enhancements (Out of Scope for v1.0)

- User authentication and role-based access control
- Product reviews and ratings
- Wishlist functionality
- Product comparison feature
- Advanced search with Elasticsearch
- Multi-language support
- Analytics dashboard
- Email notifications
- Product availability notifications
- SEO optimizations (meta tags, structured data)

## 13. Acceptance Criteria

### 13.1 User Site
- [ ] Users can browse all products by category
- [ ] Users can view detailed product information including specs
- [ ] Users can see product variants with images
- [ ] Users can search products by name
- [ ] Users can filter products by tags
- [ ] Site is responsive on mobile, tablet, and desktop
- [ ] All images load properly with appropriate alt text

### 13.2 Admin Site
- [ ] Admin can create new products with all fields
- [ ] Admin can edit existing products
- [ ] Admin can delete products
- [ ] Admin can manage categories
- [ ] Admin can upload and manage product images
- [ ] Admin can add/edit product variants
- [ ] Admin can add/edit product specifications
- [ ] Form validation works correctly
- [ ] Success/error messages display appropriately
- [ ] AI features generate descriptions when Ollama is available

### 13.3 Technical
- [ ] All services start successfully with docker-compose
- [ ] Database migrations run automatically
- [ ] Seed data loads from mock-products.json
- [ ] API endpoints return correct data
- [ ] CORS is configured correctly for frontends
- [ ] Swagger documentation is accessible
- [ ] Environment variables are properly configured
- [ ] Docker health checks pass for all services

## 14. Glossary

- **Product**: A gaming hardware item (console or accessory)
- **Category**: Top-level grouping (Game Consoles, Accessories)
- **Subcategory**: Secondary grouping within accessories (controllers, audio, etc.)
- **Variant**: Color or style variation of a product
- **Specs**: Technical specifications (processor, RAM, etc.)
- **Slug**: URL-friendly identifier (e.g., "neostation-6-pro")
- **Tag**: Searchable/filterable label (e.g., "wireless", "4k")

## 15. Constraints and Assumptions

### 15.1 Constraints
- No authentication/authorization system in v1.0
- No e-commerce functionality (cart, checkout, payments)
- No inventory management
- Ollama must be installed separately by users
- Images stored in file system (not S3 or CDN in v1.0)

### 15.2 Assumptions
- Users have Docker and Docker Compose installed
- Ollama is available on host machine for AI features
- Single currency (USD) for all products
- English language only
- Modern browser support (Chrome, Firefox, Safari, Edge - last 2 versions)
- Maximum 1000 products expected in database

## 16. Success Metrics

- Successfully deploy all services with single docker-compose command
- Load all 10 mock products into database
- Admin can perform full CRUD operations on products
- Users can browse and view all products
- Page load times under 3 seconds
- Zero critical bugs in acceptance testing

---

**Document Status:** Draft
**Approval Status:** Pending Review
**Next Review Date:** TBD
