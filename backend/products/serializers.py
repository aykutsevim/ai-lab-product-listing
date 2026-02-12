from django.db.models import Count
from django.utils.text import slugify
from rest_framework import serializers

from .models import (
    Category,
    Product,
    ProductImage,
    ProductSpec,
    ProductTag,
    ProductVariant,
)


# ---------------------------------------------------------------------------
# Leaf serializers
# ---------------------------------------------------------------------------


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "product_count", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_slug(self, value):
        return value or slugify(self.initial_data.get("name", ""))

    def create(self, validated_data):
        if not validated_data.get("slug"):
            validated_data["slug"] = slugify(validated_data["name"])
        return super().create(validated_data)


class ProductTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductTag
        fields = ["id", "name", "slug"]
        read_only_fields = ["id"]

    def create(self, validated_data):
        if not validated_data.get("slug"):
            validated_data["slug"] = slugify(validated_data["name"])
        return super().create(validated_data)


class ProductSpecSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductSpec
        fields = ["id", "key", "value"]
        read_only_fields = ["id"]


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ["id", "name", "color"]
        read_only_fields = ["id"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "url", "alt", "variant"]
        read_only_fields = ["id"]


# ---------------------------------------------------------------------------
# Product serializers
# ---------------------------------------------------------------------------


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""

    category = CategorySerializer(read_only=True)
    tags = serializers.SlugRelatedField(
        many=True, read_only=True, slug_field="name"
    )
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "product_id",
            "name",
            "slug",
            "category",
            "brand",
            "price",
            "currency",
            "short_description",
            "subcategory",
            "tags",
            "image",
        ]

    def get_image(self, obj):
        first = obj.images.first()
        if first:
            return {"url": first.url, "alt": first.alt}
        return None


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full serializer for detail views with all nested data."""

    category = CategorySerializer(read_only=True)
    tags = serializers.SlugRelatedField(
        many=True, read_only=True, slug_field="name"
    )
    specs = ProductSpecSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "product_id",
            "name",
            "slug",
            "category",
            "brand",
            "price",
            "currency",
            "short_description",
            "description",
            "subcategory",
            "tags",
            "specs",
            "variants",
            "images",
            "created_at",
            "updated_at",
        ]


class ProductWriteSerializer(serializers.ModelSerializer):
    """Serializer for creating / updating products with nested writes."""

    category = serializers.SlugRelatedField(
        slug_field="slug", queryset=Category.objects.all()
    )
    tags = serializers.ListField(
        child=serializers.CharField(),
        required=False,
    )
    specs = ProductSpecSerializer(many=True, required=False)
    variants = ProductVariantSerializer(many=True, required=False)
    images = ProductImageSerializer(many=True, required=False)

    class Meta:
        model = Product
        fields = [
            "id",
            "product_id",
            "name",
            "slug",
            "category",
            "brand",
            "price",
            "currency",
            "short_description",
            "description",
            "subcategory",
            "tags",
            "specs",
            "variants",
            "images",
        ]
        read_only_fields = ["id"]

    def to_representation(self, instance):
        """Use the detail serializer for response output."""
        return ProductDetailSerializer(instance).data

    def validate_slug(self, value):
        return value or slugify(self.initial_data.get("name", ""))

    @staticmethod
    def _set_tags(product, tag_names):
        """Resolve tag names to ProductTag instances via get_or_create."""
        tags = []
        for name in tag_names:
            tag, _ = ProductTag.objects.get_or_create(
                name=name,
                defaults={"slug": slugify(name)},
            )
            tags.append(tag)
        product.tags.set(tags)

    def create(self, validated_data):
        if not validated_data.get("slug"):
            validated_data["slug"] = slugify(validated_data["name"])

        tag_names = validated_data.pop("tags", [])
        specs_data = validated_data.pop("specs", [])
        variants_data = validated_data.pop("variants", [])
        images_data = validated_data.pop("images", [])

        product = Product.objects.create(**validated_data)
        self._set_tags(product, tag_names)

        for spec in specs_data:
            ProductSpec.objects.create(product=product, **spec)

        variant_map = {}
        for v in variants_data:
            variant = ProductVariant.objects.create(product=product, **v)
            variant_map[variant.id] = variant

        for img in images_data:
            ProductImage.objects.create(product=product, **img)

        return product

    def update(self, instance, validated_data):
        tag_names = validated_data.pop("tags", None)
        specs_data = validated_data.pop("specs", None)
        variants_data = validated_data.pop("variants", None)
        images_data = validated_data.pop("images", None)

        # Update scalar fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update M2M tags
        if tag_names is not None:
            self._set_tags(instance, tag_names)

        # Replace specs
        if specs_data is not None:
            instance.specs.all().delete()
            for spec in specs_data:
                ProductSpec.objects.create(product=instance, **spec)

        # Replace variants
        if variants_data is not None:
            instance.variants.all().delete()
            for v in variants_data:
                ProductVariant.objects.create(product=instance, **v)

        # Replace images
        if images_data is not None:
            instance.images.all().delete()
            for img in images_data:
                ProductImage.objects.create(product=instance, **img)

        return instance
