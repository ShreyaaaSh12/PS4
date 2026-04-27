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
    # convert decimal degrees to radians 
    lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])

    # haversine formula 
    dlon = lon2 - lon1 
    dlat = lat2 - lat1 
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a)) 
    r = 6371 # Radius of earth in kilometers
    return c * r

def generate_embedding(text: str) -> list:
    return model.encode(text).tolist()

def is_duplicate(incident_a, incident_b, threshold_distance_km=1.0, threshold_similarity=0.85):
    """
    Checks if two incidents are likely the same event.
    Requires distance < 1km and semantic similarity > 0.85
    """
    # Check geospatial distance
    distance = haversine(
        incident_a["lng"], incident_a["lat"], 
        incident_b["lng"], incident_b["lat"]
    )
    
    if distance > threshold_distance_km:
        return False, 0.0, distance
        
    # Check semantic similarity of descriptions
    emb_a = model.encode(incident_a["description"])
    emb_b = model.encode(incident_b["description"])
    
    similarity = 1 - cosine(emb_a, emb_b)
    
    is_dup = similarity >= threshold_similarity
    
    return is_dup, similarity, distance
