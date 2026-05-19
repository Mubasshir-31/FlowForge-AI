from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from requests.exceptions import RequestException

from app.services.ai_service import (
    AIServiceError,
    InvalidAIResponseError,
    MissingOpenRouterKeyError,
    generate_workflow_from_prompt,
)
from app.utils.jwt_handler import get_current_user


router = APIRouter(tags=["AI Workflow Generator"])


class GenerateWorkflowRequest(BaseModel):
    prompt: str = Field(..., min_length=1)


@router.post("/generate-workflow")
def generate_workflow(
    request: GenerateWorkflowRequest,
    current_user: dict = Depends(get_current_user),
):
    """Generate workflow JSON from a user prompt. The workflow is not saved here."""
    prompt = request.prompt.strip()

    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Prompt cannot be empty.",
        )

    try:
        return generate_workflow_from_prompt(prompt)
    except MissingOpenRouterKeyError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        )
    except RequestException:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not reach AI provider.",
        )
    except AIServiceError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(error),
        )
    except InvalidAIResponseError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(error),
        )
