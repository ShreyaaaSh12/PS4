from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

from services import gemini_service, clustering_service

router = APIRouter()

# ---------------- MODELS ----------------
class ReportRequest(BaseModel):
    text: str
    lat: float
    lng: float


class VerificationRequest(BaseModel):
    task_description: str
    image_base64: str


class IncidentData(BaseModel):
    description: str
    lat: float
    lng: float


class ClusterRequest(BaseModel):
    new_incident: IncidentData
    existing_incidents: List[IncidentData]


# ---------------- ANALYZE ----------------
@router.post("/analyze-incident")
def analyze_incident(req: ReportRequest):
    data = gemini_service.extract_incident_data(req.text)

    return {
        "success": True,
        "extracted_data": data,
        "location": {
            "lat": req.lat,
            "lng": req.lng
        }
    }


# ---------------- CLUSTER ----------------
@router.post("/cluster")
def check_clusters(req: ClusterRequest):

    for index, existing in enumerate(req.existing_incidents):
        is_dup, sim, dist = clustering_service.is_duplicate(
            req.new_incident.dict(),
            existing.dict()
        )

        if is_dup:
            return {
                "is_duplicate": True,
                "master_index": index,
                "similarity": sim,
                "distance_km": dist
            }

    return {"is_duplicate": False}


# ---------------- VERIFY ----------------
@router.post("/verify-help")
def verify_help(req: VerificationRequest):
    return gemini_service.verify_proof_of_help(
        req.image_base64,
        req.task_description
    )