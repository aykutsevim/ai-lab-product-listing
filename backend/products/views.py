from django.db.models import Count
from rest_framework import mixins, viewsets
from rest_framework.pagination import PageNumberPagination

from .filters import ProductFilter
from .models import (
    Category,
    Product,
    ProductImage,
    ProductSpec,
    ProductTag,
    ProductVariant,
)
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductImageSerializer,
    ProductListSerializer,
    ProductSpecSerializer,
    ProductTagSerializer,
    ProductVariantSerializer,
    ProductWriteSerializer,
)


# ---------------------------------------------------------------------------
# Custom pagination
# ---------------------------------------------------------------------------


class ProductPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 100


# ---------------------------------------------------------------------------
# Mixin for nested viewsets scoped to a product by slug
# ---------------------------------------------------------------------------


class ProductNestedMixin:
    """Filters queryset to the product identified by the URL slug."""

    def get_product(self):
        return Product.objects.get(slug=self.kwargs["product_slug"])

    def get_queryset(self):
        return super().get_queryset().filter(product__slug=self.kwargs["product_slug"])

    def perform_create(self, serializer):
        serializer.save(product=self.get_product())


# ---------------------------------------------------------------------------
# ViewSets
# ---------------------------------------------------------------------------


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Category.objects.annotate(product_count=Count("products"))


class ProductViewSet(viewsets.ModelViewSet):
    lookup_field = "slug"
    pagination_class = ProductPagination
    filterset_class = ProductFilter
    search_fields = ["name", "description", "short_description", "brand"]
    ordering_fields = ["price", "name", "created_at"]
    ordering = ["name"]

    def get_queryset(self):
        return (
            Product.objects
            .select_related("category")
            .prefetch_related("tags", "specs", "variants", "images")
        )

    def get_serializer_class(self):
        if self.action == "list":
            return ProductListSerializer
        if self.action in ("create", "update", "partial_update"):
            return ProductWriteSerializer
        return ProductDetailSerializer


class ProductVariantViewSet(ProductNestedMixin, viewsets.ModelViewSet):
    serializer_class = ProductVariantSerializer
    queryset = ProductVariant.objects.all()


class ProductImageViewSet(ProductNestedMixin, viewsets.ModelViewSet):
    serializer_class = ProductImageSerializer
    queryset = ProductImage.objects.all()


class ProductSpecViewSet(ProductNestedMixin, viewsets.ModelViewSet):
    serializer_class = ProductSpecSerializer
    queryset = ProductSpec.objects.all()


class TagViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = ProductTagSerializer
    queryset = ProductTag.objects.all()
    lookup_field = "slug"
