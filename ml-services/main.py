from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from services.gemini_service import extract_incident_data
from services.clustering_service import is_duplicate

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    text: str
    image_base64: Optional[str] = None

class ClusterRequest(BaseModel):
    new_incident: dict
    existing_incidents: list

@app.post("/extract")
def analyze(req: AnalyzeRequest):
    # Calls your Gemini 3.1 service
    return extract_incident_data(req.text, req.image_base64)

@app.post("/api/v1/cluster")
def cluster(req: ClusterRequest):
    for i, existing in enumerate(req.existing_incidents):
        is_dup, sim, dist = is_duplicate(req.new_incident, existing)
        if is_dup:
            return {
                "is_duplicate": True,
                "master_index": i,
                "similarity": sim,
                "distance_km": dist
            }
    return {"is_duplicate": False}