from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views
from .ai_views import AIStatusView, GenerateDescriptionView, SuggestTagsView

router = DefaultRouter()
router.register(r"categories", views.CategoryViewSet, basename="category")
router.register(r"products", views.ProductViewSet, basename="product")
router.register(r"tags", views.TagViewSet, basename="tag")

# Nested routers for product sub-resources
product_variants_router = DefaultRouter()
product_variants_router.register(
    r"variants", views.ProductVariantViewSet, basename="product-variant"
)

product_images_router = DefaultRouter()
product_images_router.register(
    r"images", views.ProductImageViewSet, basename="product-image"
)

product_specs_router = DefaultRouter()
product_specs_router.register(
    r"specs", views.ProductSpecViewSet, basename="product-spec"
)

urlpatterns = [
    # AI endpoints
    path("ai/status/", AIStatusView.as_view(), name="ai-status"),
    path("ai/generate-description/", GenerateDescriptionView.as_view(), name="ai-generate-description"),
    path("ai/suggest-tags/", SuggestTagsView.as_view(), name="ai-suggest-tags"),
    # REST API
    path("", include(router.urls)),
    path(
        "products/<slug:product_slug>/",
        include(product_variants_router.urls),
    ),
    path(
        "products/<slug:product_slug>/",
        include(product_images_router.urls),
    ),
    path(
        "products/<slug:product_slug>/",
        include(product_specs_router.urls),
    ),
]
