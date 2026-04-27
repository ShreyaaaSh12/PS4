import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet's default icon issue with React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Incident {
  id: number;
  type: string;
  lat: number;
  lng: number;
  urgency_level: string;
}

const CrisisMap: React.FC<{ incidents: Incident[] }> = ({ incidents }) => {
  const defaultCenter: [number, number] = [28.6139, 77.2090]; // New Delhi

  const getColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return '#EF4444'; // red
      case 'High': return '#F97316'; // orange
      case 'Medium': return '#EAB308'; // yellow
      default: return '#3B82F6'; // blue
    }
  };

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%', background: '#030712' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {incidents.map((incident) => (
          <CircleMarker
            key={incident.id}
            center={[incident.lat, incident.lng]}
            pathOptions={{ 
              color: getColor(incident.urgency_level),
              fillColor: getColor(incident.urgency_level),
              fillOpacity: 0.5,
              weight: 2
            }}
            radius={15}
          >
            <Popup className="custom-popup">
              <div className="p-1">
                <h3 className="font-bold text-lg text-gray-900">{incident.type}</h3>
                <p className="text-gray-600 mb-2">Urgency: <strong className="text-black">{incident.urgency_level}</strong></p>
                <div className="text-xs text-gray-500">
                  ID: {incident.id}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      
      <style>{`
        .leaflet-container {
          background-color: transparent !important;
        }
        .custom-popup .leaflet-popup-content-wrapper {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(8px);
          border-radius: 12px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
        }
        .custom-popup .leaflet-popup-tip {
          background: rgba(255, 255, 255, 0.95);
        }
      `}</style>
    </div>
  );
};

export default CrisisMap;
