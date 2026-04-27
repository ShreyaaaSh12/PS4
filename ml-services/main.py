from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv

from services.gemini_service import extract_incident_data, verify_proof_of_help

load_dotenv()

print("Gemini API KEY loaded:", os.getenv("GOOGLE_API_KEY") is not None)

app = FastAPI(title="CrisisSync ML API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ======================
# REQUEST MODELS
# ======================

class AnalyzeRequest(BaseModel):
    text: str

class VerifyRequest(BaseModel):
    image_base64: str
    task_description: str


# ======================
# ROUTES
# ======================

@app.get("/")
def read_root():
    return {"message": "Welcome to CrisisSync ML Service"}


@app.post("/analyze")
def analyze_incident(req: AnalyzeRequest):
    return extract_incident_data(req.text)


@app.post("/verify")
def verify_task(req: VerifyRequest):
    return verify_proof_of_help(req.image_base64, req.task_description)