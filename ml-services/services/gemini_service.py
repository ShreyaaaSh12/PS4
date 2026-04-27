import os
import json
import time
import random
import logging
import google.generativeai as genai
from dotenv import load_dotenv

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

API_KEY = os.getenv("GOOGLE_API_KEY")

if not API_KEY:
    raise Exception("GOOGLE_API_KEY not found in .env file")

genai.configure(api_key=API_KEY)
model = genai.GenerativeModel("gemini-2.0-flash")

def call_gemini_with_retry(prompt: str, max_retries: int = 3, base_delay: int = 2) -> str:
    """
    Calls the Gemini API with exponential backoff retry logic.
    Catches 429 Quota Exceeded and Resource Exhausted errors.
    """
    for attempt in range(max_retries):
        try:
            # Using generation_config to ensure JSON output if supported by the SDK version
            response = model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json",
                )
            )
            return response.text
        except Exception as e:
            error_msg = str(e).lower()
            # Check if error is related to quota, rate limits, or 429 status
            is_quota_error = "429" in error_msg or "quota" in error_msg or "resource exhausted" in error_msg
            
            if is_quota_error:
                if attempt < max_retries - 1:
                    # Exponential backoff with jitter
                    wait_time = (base_delay ** attempt) + random.uniform(0, 1)
                    logger.warning(f"Gemini API Quota Exceeded (429). Retrying in {wait_time:.2f}s... (Attempt {attempt + 1}/{max_retries})")
                    time.sleep(wait_time)
                else:
                    logger.error(f"Gemini API Quota Exceeded. Max retries ({max_retries}) reached. Error: {e}")
                    raise e
            else:
                logger.error(f"Unexpected Gemini API error: {e}")
                raise e


def extract_incident_data(text: str):
    prompt = f"""
You are an emergency response AI.

Extract structured disaster information.

Return ONLY JSON:
{{
  "disaster_type": "",
  "urgency_level": "Low | Medium | High | Critical",
  "people_affected": number,
  "resources_needed": [],
  "priority_score": number (0-100)
}}

TEXT:
{text}
"""

    try:
        response_text = call_gemini_with_retry(prompt)
        return json.loads(response_text)

    except Exception as e:
        logger.error(f"Fallback triggered for extract_incident_data due to error: {e}")
        # Safe fallback mock response to prevent backend from crashing during the demo
        return {
            "disaster_type": "Unknown",
            "urgency_level": "High",
            "people_affected": 0,
            "resources_needed": ["Help needed"],
            "priority_score": 50,
            "error": "Failed to connect to AI service. Using safe fallback.",
            "original_error": str(e)
        }


def verify_proof_of_help(image_base64: str, task_description: str):
    # Note: image_base64 should be converted to a proper format for Vision models if used.
    # We are preserving the existing prompt structure while adding the robustness needed.
    prompt = f"""
Verify if this task was completed.

Task: {task_description}

Return JSON:
{{
  "verified": true/false,
  "confidence": number,
  "reason": ""
}}
"""

    try:
        response_text = call_gemini_with_retry(prompt)
        return json.loads(response_text)

    except Exception as e:
        logger.error(f"Fallback triggered for verify_proof_of_help due to error: {e}")
        # Safe fallback mock response to prevent backend from crashing during the demo
        return {
            "verified": False,
            "confidence": 0,
            "reason": "AI verification failed due to quota/connectivity issues. Defaulting to unverified.",
            "original_error": str(e)
        }