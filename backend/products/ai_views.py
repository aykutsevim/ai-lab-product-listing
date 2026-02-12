"""
AI-powered views for product description generation and tag suggestion.
"""
from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from . import ai_service


class GenerateDescriptionSerializer(serializers.Serializer):
    name = serializers.CharField(required=True)
    brand = serializers.CharField(required=True)
    category = serializers.CharField(required=True)
    specs = serializers.DictField(child=serializers.CharField(), required=False)
    tags = serializers.ListField(child=serializers.CharField(), required=False)


class SuggestTagsSerializer(serializers.Serializer):
    name = serializers.CharField(required=True)
    brand = serializers.CharField(required=True)
    category = serializers.CharField(required=True)
    description = serializers.CharField(required=False, allow_blank=True)


class AIStatusView(APIView):
    """GET /api/v1/ai/status/ — Check if Ollama AI features are available."""

    def get(self, request):
        enabled = ai_service.is_enabled()
        reachable = ai_service.check_health() if enabled else False
        return Response({
            "enabled": enabled,
            "reachable": reachable,
            "model": ai_service.settings.OLLAMA_MODEL if enabled else None,
        })


class GenerateDescriptionView(APIView):
    """POST /api/v1/ai/generate-description/ — Generate product descriptions."""

    def post(self, request):
        if not ai_service.is_enabled():
            return Response(
                {"error": "AI features are disabled."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        serializer = GenerateDescriptionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            result = ai_service.generate_description(
                name=data["name"],
                brand=data["brand"],
                category=data["category"],
                specs=data.get("specs"),
                tags=data.get("tags"),
            )
            return Response(result)
        except ai_service.OllamaError as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )


class SuggestTagsView(APIView):
    """POST /api/v1/ai/suggest-tags/ — Suggest tags for a product."""

    def post(self, request):
        if not ai_service.is_enabled():
            return Response(
                {"error": "AI features are disabled."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        serializer = SuggestTagsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            result = ai_service.suggest_tags(
                name=data["name"],
                brand=data["brand"],
                category=data["category"],
                description=data.get("description"),
            )
            return Response(result)
        except ai_service.OllamaError as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
