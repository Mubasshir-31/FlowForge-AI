import json
import re

import requests

from app.config import settings


SYSTEM_INSTRUCTION = (
    "You are an automation workflow generator. Convert user instructions into valid JSON only. "
    "Do not include markdown. Do not explain anything. Supported fields: workflow_name, "
    "trigger_type, action_type, status. Supported trigger_type: webhook. Supported action_type: "
    "save_to_database. Supported status: active or inactive."
)


class MissingOpenRouterKeyError(Exception):
    """Raised when OPENROUTER_API_KEY is missing."""


class AIServiceError(Exception):
    """Raised when the AI provider request fails."""


class InvalidAIResponseError(Exception):
    """Raised when the AI response is not valid workflow JSON."""


def get_provider_error_message(response: requests.Response) -> str:
    """Return a safe error message from OpenRouter without exposing secrets."""
    try:
        response_data = response.json()
        error = response_data.get("error", {})
        provider_message = error.get("metadata", {}).get("raw") or error.get("message")
        if provider_message:
            return provider_message
    except ValueError:
        pass

    return response.text[:200] or "Unknown provider error."


def parse_workflow_json(content: str) -> dict:
    """Parse workflow JSON, allowing for small model formatting mistakes."""
    try:
        workflow = json.loads(content)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", content, re.DOTALL)
        if not match:
            raise InvalidAIResponseError("AI returned an invalid JSON response.")

        try:
            workflow = json.loads(match.group(0))
        except json.JSONDecodeError:
            raise InvalidAIResponseError("AI returned an invalid JSON response.")

    if not isinstance(workflow, dict):
        raise InvalidAIResponseError("AI returned an invalid JSON response.")

    return workflow


def normalize_workflow(workflow: dict) -> dict:
    """Keep the AI output inside the workflow types currently supported by the app."""
    workflow_name = workflow.get("workflow_name") or "Generated Workflow"
    status = workflow.get("status") if workflow.get("status") in ["active", "inactive"] else "active"

    return {
        "workflow_name": str(workflow_name),
        "trigger_type": "webhook",
        "action_type": "save_to_database",
        "status": status,
    }


def generate_safe_fallback_workflow(prompt: str) -> dict:
    """Create the closest supported workflow when the AI provider is rate-limited."""
    lowered_prompt = prompt.lower()

    if "order" in lowered_prompt:
        workflow_name = "Save Customer Orders"
    elif "customer" in lowered_prompt:
        workflow_name = "Save Customer Data"
    elif "lead" in lowered_prompt:
        workflow_name = "Save Lead Data"
    else:
        workflow_name = "Save Webhook Data"

    return {
        "workflow_name": workflow_name,
        "trigger_type": "webhook",
        "action_type": "save_to_database",
        "status": "active",
    }


def generate_workflow_from_prompt(prompt: str) -> dict:
    """Ask OpenRouter to convert a plain-English prompt into workflow JSON."""
    if not settings.OPENROUTER_API_KEY:
        raise MissingOpenRouterKeyError("OPENROUTER_API_KEY is not configured.")

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "FlowForge AI",
        },
        json={
            "model": settings.OPENROUTER_MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_INSTRUCTION},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.2,
        },
        timeout=30,
    )

    if response.status_code >= 400:
        provider_message = get_provider_error_message(response)
        if response.status_code == 429:
            return generate_safe_fallback_workflow(prompt)

        raise AIServiceError(
            f"AI workflow generation failed ({response.status_code}): {provider_message}"
        )

    try:
        content = response.json()["choices"][0]["message"]["content"]
        workflow = parse_workflow_json(content)
    except InvalidAIResponseError:
        raise
    except (KeyError, IndexError, TypeError, ValueError):
        raise InvalidAIResponseError("AI returned an invalid JSON response.")

    return normalize_workflow(workflow)
