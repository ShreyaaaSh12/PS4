import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldAlert, Globe2, Users } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl"
      >
        <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium">
          AI-Powered Crisis Response
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
          Bridge the Gap in <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            Times of Crisis
          </span>
        </h1>
        <p className="text-xl text-gray-400 mb-10 leading-relaxed">
          CrisisSync connects citizens, volunteers, and agencies using AI-driven incident extraction, real-time mapping, and smart volunteer matching.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/report" className="btn-danger w-full sm:w-auto flex items-center justify-center gap-2">
            <ShieldAlert size={20} />
            Report Emergency
          </Link>
          <Link to="/dashboard" className="glass-panel px-6 py-3 w-full sm:w-auto hover:bg-white/20 transition-all flex items-center justify-center gap-2 font-semibold">
            <Globe2 size={20} />
            View Live Map
          </Link>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 w-full max-w-5xl">
        <FeatureCard 
          icon={<ShieldAlert size={32} className="text-danger" />}
          title="AI Reporting"
          desc="Gemini-powered extraction of structured data from raw text or audio."
        />
        <FeatureCard 
          icon={<Globe2 size={32} className="text-primary" />}
          title="Live Clusters"
          desc="Vector embeddings automatically merge duplicate reports in real-time."
        />
        <FeatureCard 
          icon={<Users size={32} className="text-secondary" />}
          title="Smart Matching"
          desc="Instantly deploy the right volunteers based on skills, assets, and location."
        />
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass-panel p-6 flex flex-col items-start text-left"
  >
    <div className="mb-4 p-3 rounded-xl bg-darker/50">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-2">{title}</h3>
    <p className="text-gray-400 leading-relaxed">{desc}</p>
  </motion.div>
);

export default Home;
