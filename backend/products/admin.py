from django.contrib import admin

from .models import (
    Category,
    Product,
    ProductImage,
    ProductSpec,
    ProductTag,
    ProductVariant,
)


class ProductSpecInline(admin.TabularInline):
    model = ProductSpec
    extra = 0


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("product_id", "name", "category", "brand", "price")
    list_filter = ("category", "brand")
    search_fields = ("name", "product_id", "brand")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductSpecInline, ProductVariantInline, ProductImageInline]


@admin.register(ProductTag)
class ProductTagAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(ProductSpec)
class ProductSpecAdmin(admin.ModelAdmin):
    list_display = ("product", "key", "value")
    list_filter = ("product",)


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ("product", "name", "color")
    list_filter = ("product",)


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ("product", "alt", "variant", "url")
    list_filter = ("product",)
