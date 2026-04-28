import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Image as ImageIcon, Send, Loader, MapPin, X } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ReportIncident: React.FC = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // New states for enhanced functionality
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Handle actual file selection and Base64 conversion
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Helper to get real device coordinates
  const getUserLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser."));
      } else {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (err) => {
            reject(new Error("Failed to retrieve location. Please allow location access."));
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setGettingLocation(true);

    try {
      // 1. Fetch real location
      const { lat, lng } = await getUserLocation();
      setGettingLocation(false);

      // 2. Send payload to backend (including image if selected)
      await axios.post(`${API_URL}/incidents/report`, {
        text,
        lat,
        lng,
        image_base64: imageBase64, // Ready for the multimodal backend
        reporter_id: 3 // Still mock ID, update when auth is implemented
      });

      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setGettingLocation(false);
      setErrorMsg(err.message || 'Failed to report incident. Is backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-8"
      >
        <h2 className="text-3xl font-bold mb-2">Report an Emergency</h2>
        <p className="text-gray-400 mb-8">
          Describe the situation. Our AI will automatically extract the disaster type, urgency, and required resources.
        </p>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <textarea
              rows={5}
              className="input-field resize-none text-lg w-full bg-darker/50 p-4 rounded-xl border border-white/10 focus:border-primary outline-none text-white"
              placeholder="e.g., There is a massive fire building up near Central Station. Multiple people are trapped on the 4th floor. We need fire trucks and ambulances immediately."
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>

          {/* Hidden File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button 
              type="button" 
              className="p-4 rounded-xl bg-darker/50 hover:bg-darker transition-colors border border-white/5 hover:border-primary/50 text-gray-400 hover:text-primary flex items-center justify-center flex-1 gap-2"
            >
              <Mic size={20} />
              <span>Voice Note</span>
            </button>
            
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className={`p-4 rounded-xl bg-darker/50 hover:bg-darker transition-colors border ${imageBase64 ? 'border-primary/50 text-primary' : 'border-white/5 text-gray-400 hover:border-primary/50 hover:text-primary'} flex items-center justify-center flex-1 gap-2`}
            >
              <ImageIcon size={20} />
              <span>{imageBase64 ? 'Photo Attached' : 'Upload Photo'}</span>
            </button>
          </div>

          {/* Image Preview Thumbnail */}
          <AnimatePresence>
            {imageBase64 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="relative w-24 h-24 rounded-lg overflow-hidden border border-white/10"
              >
                <img src={imageBase64} alt="Incident preview" className="object-cover w-full h-full" />
                <button 
                  type="button"
                  onClick={() => setImageBase64(null)}
                  className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-red-500 transition"
                >
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading || gettingLocation}
            className="btn-danger w-full flex items-center justify-center gap-2 text-lg py-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white transition-all font-semibold"
          >
            {gettingLocation ? (
              <><MapPin className="animate-bounce" /> Pinpointing Location...</>
            ) : loading ? (
              <><Loader className="animate-spin" /> Analyzing with AI...</>
            ) : (
              <><Send /> Submit Report</>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ReportIncident;