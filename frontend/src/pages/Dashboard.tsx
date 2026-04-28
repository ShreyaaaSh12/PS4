import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, AlertTriangle, Users, Loader } from 'lucide-react';
import axios from 'axios';
import { io } from 'socket.io-client';
import CrisisMap from '../components/CrisisMap';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:5000';

interface Incident {
  id: number;
  type: string;
  lat: number;
  lng: number;
  urgency_level: string;
  priority_score: number;
}

const Dashboard: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  const sanitizeIncident = (inc: any): Incident => ({
    ...inc,
    // Safely map 'disaster_type' to 'type' if backend sends it that way
    type: inc.type || inc.disaster_type || 'Emergency',
    lat: parseFloat(inc.lat),
    lng: parseFloat(inc.lng),
    priority_score: inc.priority_score ? parseFloat(inc.priority_score) : 0
  });

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const res = await axios.get(`${API_URL}/incidents`);
        
        // CRITICAL FIX: Extract the array from the 'data' property
        const incidentsArray = res.data.data || res.data; 
        
        const validData = incidentsArray
          .map(sanitizeIncident)
          .filter((inc: Incident) => !isNaN(inc.lat) && !isNaN(inc.lng));
          
        setIncidents(validData);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();

    const socket = io(WS_URL);
    socket.on('new_incident', (incident: any) => {
      const sanitized = sanitizeIncident(incident);
      if (!isNaN(sanitized.lat) && !isNaN(sanitized.lng)) {
        setIncidents((prev) => [sanitized, ...prev]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      <div className="lg:col-span-2 glass-panel overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-darker/50 backdrop-blur-sm z-10">
            <Loader className="animate-spin text-primary" size={40} />
          </div>
        )}
        <CrisisMap incidents={incidents} />
      </div>

      <div className="glass-panel p-6 flex flex-col h-full overflow-hidden">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <AlertTriangle className="text-danger" />
          Active Incidents
        </h2>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
          {incidents.length === 0 && !loading ? (
            <div className="text-center text-gray-500 py-10">No active incidents.</div>
          ) : (
            incidents.map((incident) => (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={`${incident.id}-${incident.lat}`}
                className="p-4 rounded-xl bg-darker/50 border border-white/5 hover:border-white/20 transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-lg">{incident.type}</h3>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    incident.urgency_level === 'Critical' ? 'bg-danger/20 text-danger' :
                    incident.urgency_level === 'High' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {incident.urgency_level}
                  </span>
                </div>
                <div className="flex items-center text-gray-400 text-sm gap-4">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {incident.lat?.toFixed(4)}, {incident.lng?.toFixed(4)}
                  </span>
                  {incident.priority_score > 0 && (
                    <span className="flex items-center gap-1 text-primary">
                      <Users size={14} />
                      Score: {incident.priority_score.toFixed(1)}
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;