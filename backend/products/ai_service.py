"""
Ollama AI service client for product description generation and tag suggestion.

Reads configuration from Django settings:
  - OLLAMA_BASE_URL
  - OLLAMA_MODEL
  - OLLAMA_ENABLED
  - OLLAMA_TIMEOUT
"""
import json
import logging

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class OllamaError(Exception):
    """Raised when Ollama communication fails."""


def is_enabled():
    return settings.OLLAMA_ENABLED


def check_health():
    """Return True if Ollama is reachable."""
    if not is_enabled():
        return False
    try:
        resp = requests.get(
            settings.OLLAMA_BASE_URL,
            timeout=5,
        )
        return resp.status_code == 200
    except requests.RequestException:
        return False


def _call_ollama(prompt):
    """Send a prompt to Ollama and return the response text."""
    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    payload = {
        "model": settings.OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
    }
    try:
        resp = requests.post(
            url,
            json=payload,
            timeout=settings.OLLAMA_TIMEOUT,
        )
        resp.raise_for_status()
        return resp.json().get("response", "")
    except requests.ConnectionError:
        raise OllamaError("Cannot connect to Ollama. Is it running?")
    except requests.Timeout:
        raise OllamaError("Ollama request timed out.")
    except requests.RequestException as e:
        raise OllamaError(f"Ollama request failed: {e}")


def generate_description(name, brand, category, specs=None, tags=None):
    """
    Generate a short_description and description for a product.

    Returns: {"short_description": "...", "description": "..."}
    """
    specs_text = ""
    if specs:
        specs_text = "\n".join(f"- {k}: {v}" for k, v in specs.items())

    tags_text = ", ".join(tags) if tags else "none"

    prompt = (
        f"You are a product copywriter for a game hardware company called GameVault.\n"
        f"Write product descriptions for the following item.\n\n"
        f"Product Name: {name}\n"
        f"Brand: {brand}\n"
        f"Category: {category}\n"
        f"Tags: {tags_text}\n"
    )
    if specs_text:
        prompt += f"Specifications:\n{specs_text}\n"

    prompt += (
        f"\nRespond ONLY with valid JSON in this exact format, no extra text:\n"
        f'{{"short_description": "A single compelling sentence (max 120 chars).", '
        f'"description": "A detailed 2-4 sentence product description."}}'
    )

    raw = _call_ollama(prompt)

    try:
        # Try to extract JSON from the response
        start = raw.find("{")
        end = raw.rfind("}") + 1
        if start == -1 or end == 0:
            raise ValueError("No JSON object found in response")
        result = json.loads(raw[start:end])
        return {
            "short_description": result.get("short_description", ""),
            "description": result.get("description", ""),
        }
    except (json.JSONDecodeError, ValueError) as e:
        logger.warning("Failed to parse Ollama response as JSON: %s", e)
        # Fallback: use the raw response as description
        return {
            "short_description": raw[:120].strip(),
            "description": raw.strip(),
        }


def suggest_tags(name, brand, category, description=None):
    """
    Suggest tags for a product.

    Returns: {"tags": ["tag1", "tag2", ...]}
    """
    prompt = (
        f"You are a product tagging assistant for a game hardware company called GameVault.\n"
        f"Suggest 4-8 relevant tags for the following product.\n\n"
        f"Product Name: {name}\n"
        f"Brand: {brand}\n"
        f"Category: {category}\n"
    )
    if description:
        prompt += f"Description: {description}\n"

    prompt += (
        f"\nRespond ONLY with valid JSON in this exact format, no extra text:\n"
        f'{{"tags": ["tag1", "tag2", "tag3"]}}'
    )

    raw = _call_ollama(prompt)

    try:
        start = raw.find("{")
        end = raw.rfind("}") + 1
        if start == -1 or end == 0:
            raise ValueError("No JSON object found in response")
        result = json.loads(raw[start:end])
        tags = result.get("tags", [])
        # Ensure all tags are strings
        return {"tags": [str(t).strip() for t in tags if t]}
    except (json.JSONDecodeError, ValueError) as e:
        logger.warning("Failed to parse Ollama tag response as JSON: %s", e)
        # Fallback: try to split by commas
        cleaned = raw.strip().strip("[]\"'")
        return {"tags": [t.strip().strip("\"'") for t in cleaned.split(",") if t.strip()]}
