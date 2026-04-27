import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Image as ImageIcon, Send, Loader } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ReportIncident: React.FC = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    try {
      // Simulate getting user location
      const lat = 28.6139 + (Math.random() - 0.5) * 0.1;
      const lng = 77.2090 + (Math.random() - 0.5) * 0.1;

      await axios.post(`${API_URL}/incidents/report`, {
        text,
        lat,
        lng,
        reporter_id: 3 // Charlie Citizen mock ID
      });

      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to report incident. Is backend running?');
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

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <textarea
              rows={5}
              className="input-field resize-none text-lg"
              placeholder="e.g., There is a massive fire building up near Central Station. Multiple people are trapped on the 4th floor. We need fire trucks and ambulances immediately."
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-4">
            <button type="button" className="p-4 rounded-xl bg-darker/50 hover:bg-darker transition-colors border border-white/5 hover:border-primary/50 text-gray-400 hover:text-primary flex items-center justify-center flex-1 gap-2">
              <Mic size={20} />
              <span>Voice Note</span>
            </button>
            <button type="button" className="p-4 rounded-xl bg-darker/50 hover:bg-darker transition-colors border border-white/5 hover:border-primary/50 text-gray-400 hover:text-primary flex items-center justify-center flex-1 gap-2">
              <ImageIcon size={20} />
              <span>Upload Photo</span>
            </button>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-danger w-full flex items-center justify-center gap-2 text-lg py-4"
          >
            {loading ? <Loader className="animate-spin" /> : <Send />}
            {loading ? 'Analyzing with AI...' : 'Submit Report'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ReportIncident;
