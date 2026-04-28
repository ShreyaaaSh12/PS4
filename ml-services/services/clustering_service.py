from sentence_transformers import SentenceTransformer
from scipy.spatial.distance import cosine
import numpy as np
from math import radians, cos, sin, asin, sqrt

# Load a lightweight embedding model
model = SentenceTransformer('all-MiniLM-L6-v2')

def haversine(lon1, lat1, lon2, lat2):
    """
    Calculate the great circle distance in kilometers between two points 
    on the earth (specified in decimal degrees)
    """
    lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
    dlon = lon2 - lon1 
    dlat = lat2 - lat1 
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a)) 
    r = 6371 # Radius of earth in kilometers
    return c * r

def is_duplicate(incident_a, incident_b, threshold_distance_km=1.0, threshold_similarity=0.85):
    """
    Checks if two incidents are likely the same event.
    Requires distance < 1km and semantic similarity > 0.85
    """
    try:
        # Check geospatial distance
        distance = haversine(
            float(incident_a["lng"]), float(incident_a["lat"]), 
            float(incident_b["lng"]), float(incident_b["lat"])
        )
        
        if distance > threshold_distance_km:
            return False, 0.0, distance
            
        # Safe text extraction to avoid KeyError
        text_a = incident_a.get("description") or incident_a.get("text") or incident_a.get("content") or ""
        text_b = incident_b.get("description") or incident_b.get("text") or incident_b.get("content") or ""
        
        # Check semantic similarity of descriptions
        emb_a = model.encode(text_a)
        emb_b = model.encode(text_b)
        
        similarity = 1 - cosine(emb_a, emb_b)
        is_dup = similarity >= threshold_similarity
        
        return is_dup, float(similarity), float(distance)
    except Exception as e:
        print(f"Clustering Error: {e}")
        return False, 0.0, 0.0