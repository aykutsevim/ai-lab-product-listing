"""
Management command to seed the database from docs/mock-products.json.

Usage:
    python manage.py seed_data           # Idempotent upsert
    python manage.py seed_data --clear   # Wipe all data first, then seed
"""
import json
from decimal import Decimal
from pathlib import Path

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from products.models import (
    Category,
    Product,
    ProductImage,
    ProductSpec,
    ProductTag,
    ProductVariant,
)

# Resolve path relative to the backend directory (manage.py location)
MOCK_DATA_PATH = Path(__file__).resolve().parents[4] / "docs" / "mock-products.json"


class Command(BaseCommand):
    help = "Seed the database from docs/mock-products.json"

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Delete all existing data before seeding",
        )

    def handle(self, *args, **options):
        data = self._load_json()

        if options["clear"]:
            self._clear_data()

        self._seed_categories(data["meta"]["categories"])
        self._seed_products(data["products"])

        self.stdout.write(self.style.SUCCESS("Seeding complete."))

    def _load_json(self):
        # Try the standard path first, fall back to /app/docs/ for Docker
        path = MOCK_DATA_PATH
        if not path.exists():
            path = Path("/app/docs/mock-products.json")
        self.stdout.write(f"Loading data from {path}")
        with open(path, "r") as f:
            return json.load(f)

    def _clear_data(self):
        self.stdout.write(self.style.WARNING("Clearing all existing data..."))
        ProductImage.objects.all().delete()
        ProductSpec.objects.all().delete()
        ProductVariant.objects.all().delete()
        Product.objects.all().delete()
        ProductTag.objects.all().delete()
        Category.objects.all().delete()
        self.stdout.write("  All data cleared.")

    def _seed_categories(self, categories_data):
        self.stdout.write("Seeding categories...")
        for cat in categories_data:
            obj, created = Category.objects.update_or_create(
                slug=cat["slug"],
                defaults={"name": cat["name"]},
            )
            status = "created" if created else "exists"
            self.stdout.write(f"  Category: {obj.name} [{status}]")

    def _seed_products(self, products_data):
        self.stdout.write("Seeding products...")
        for item in products_data:
            category = Category.objects.get(slug=item["category"])

            product, created = Product.objects.update_or_create(
                product_id=item["id"],
                defaults={
                    "name": item["name"],
                    "slug": item["slug"],
                    "category": category,
                    "brand": item["brand"],
                    "price": Decimal(str(item["price"])),
                    "currency": item.get("currency", "USD"),
                    "short_description": item.get("shortDescription", ""),
                    "description": item.get("description", ""),
                    "subcategory": item.get("subcategory"),
                },
            )
            status = "created" if created else "updated"
            self.stdout.write(f"  Product: {product.name} [{status}]")

            self._seed_tags(product, item.get("tags", []))
            self._seed_specs(product, item.get("specs", {}))
            variant_map = self._seed_variants(product, item.get("variants", []))
            self._seed_images(product, item.get("images", []), variant_map)

    def _seed_tags(self, product, tags_data):
        tag_objects = []
        for tag_name in tags_data:
            tag, _ = ProductTag.objects.get_or_create(
                slug=slugify(tag_name),
                defaults={"name": tag_name},
            )
            tag_objects.append(tag)
        product.tags.set(tag_objects)

    def _seed_specs(self, product, specs_data):
        for key, value in specs_data.items():
            ProductSpec.objects.update_or_create(
                product=product,
                key=key,
                defaults={"value": value},
            )

    def _seed_variants(self, product, variants_data):
        """Seed variants and return a name->instance map for image linking."""
        variant_map = {}
        for v in variants_data:
            variant, _ = ProductVariant.objects.update_or_create(
                product=product,
                name=v["name"],
                defaults={"color": v["color"]},
            )
            variant_map[v["name"]] = variant
        return variant_map

    def _seed_images(self, product, images_data, variant_map):
        for img in images_data:
            variant = variant_map.get(img.get("variant"))
            ProductImage.objects.update_or_create(
                product=product,
                url=img["url"],
                defaults={
                    "alt": img["alt"],
                    "variant": variant,
                },
            )
