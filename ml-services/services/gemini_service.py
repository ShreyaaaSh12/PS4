import os
import json
import logging
import google.generativeai as genai
from google.api_core.exceptions import (
    ResourceExhausted, 
    DeadlineExceeded, 
    ServiceUnavailable, 
    GoogleAPIError,
    InternalServerError
)
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

# Configure logging to track fallbacks
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# --- Initialize API Keys ---
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GOOGLE_API_KEY:
    logger.warning("GOOGLE_API_KEY missing. Primary model will fail.")
if not GROQ_API_KEY:
    logger.warning("GROQ_API_KEY missing. Fallback model will fail.")

# --- Initialize Models ---
if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)
    gemini_model = genai.GenerativeModel('gemini-3.1-flash-lite-preview')

if GROQ_API_KEY:
    groq_client = Groq(api_key=GROQ_API_KEY)

GROQ_MODEL = "llama-3.1-8b-instant"

def _parse_json_response(text: str) -> dict:
    """Utility to safely extract JSON from model outputs."""
    clean_text = text.strip()
    if clean_text.startswith("```json"):
        clean_text = clean_text[7:]
    elif clean_text.startswith("```"):
        clean_text = clean_text[3:]
    if clean_text.endswith("```"):
        clean_text = clean_text[:-3]
    return json.loads(clean_text.strip())


# -----------------------------
# INCIDENT EXTRACTION
# -----------------------------
def extract_incident_data(text: str, image_base64: str = None):
    prompt = f"""
Extract disaster data from the text and attached image (if provided).

Return ONLY valid JSON:
{{
  "disaster_type": "",
  "urgency_level": "Low | Medium | High | Critical",
  "people_affected": 0,
  "resources_needed": [],
  "priority_score": 0
}}

TEXT:
{text}
"""
    try:
        # TRY PRIMARY: Google Gemini
        logger.info("Extracting incident data via Primary Model (Gemini)")
        
        # Format image for Gemini if one was uploaded
        contents = [prompt]
        if image_base64:
            clean_b64 = image_base64.split(",")[-1] if "," in image_base64 else image_base64
            contents.append({"mime_type": "image/jpeg", "data": clean_b64})

        response = gemini_model.generate_content(
            contents,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json",
            )
        )
        return json.loads(response.text)
        
    except (ResourceExhausted, DeadlineExceeded, ServiceUnavailable, GoogleAPIError, InternalServerError, Exception) as api_err:
        logger.warning(f"Gemini API failure ({type(api_err).__name__}): {api_err}. Triggering Groq Fallback.")
        
        # FALLBACK: Groq (Text Only processing)
        try:
            response = groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            return _parse_json_response(response.choices[0].message.content)
            
        except Exception as e:
            logger.error(f"Groq Fallback also failed: {e}")
            return {
                "disaster_type": "Unknown",
                "urgency_level": "High",
                "people_affected": 0,
                "resources_needed": [],
                "priority_score": 50,
                "error": str(e)
            }


# -----------------------------
# VERIFICATION (SAFE MODEL FIX)
# -----------------------------
def verify_proof_of_help(image_base64: str, task_description: str):
    prompt = f"""
Verify volunteer task completion based on the evidence provided.

Task: {task_description}

Return ONLY JSON:
{{
  "verified": true,
  "confidence": 0.0,
  "reason": ""
}}
"""
    try:
        # TRY PRIMARY: Google Gemini (Native Multimodal Support)
        logger.info("Verifying proof via Primary Model (Gemini)")
        
        # Format image for Gemini
        image_parts = []
        if image_base64:
            clean_b64 = image_base64.split(",")[-1] if "," in image_base64 else image_base64
            # Defaulting to image/jpeg; Gemini will auto-infer if the base64 structure is standard
            image_parts = [{"mime_type": "image/jpeg", "data": clean_b64}]

        contents = [prompt] + image_parts
        
        response = gemini_model.generate_content(
            contents,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json",
            )
        )
        return json.loads(response.text)

    except (ResourceExhausted, DeadlineExceeded, ServiceUnavailable, GoogleAPIError, InternalServerError, Exception) as api_err:
        logger.warning(f"Gemini API failure ({type(api_err).__name__}): {api_err}. Triggering Groq Fallback.")
        
        # FALLBACK: Groq 
        # (Llama-3.1-8b is a text model, mimicking original logic where it parses without image)
        try:
            response = groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            return _parse_json_response(response.choices[0].message.content)
            
        except Exception as e:
            logger.error(f"Groq Fallback also failed: {e}")
            return {
                "verified": False,
                "confidence": 0,
                "reason": str(e)
            }