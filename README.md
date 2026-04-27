# CrisisSync

AI-powered Crisis Response and Coordination Platform.

## Features
- **AI Incident Reporting**: Uses Gemini to extract structured incident data from text.
- **Incident Clustering**: Uses SentenceTransformers to merge duplicate reports.
- **Real-Time Heatmap**: Live updates using WebSockets and React-Leaflet.
- **Smart Volunteer Matching**: PostgreSQL backend for spatial and skill-based matching.

## Prerequisites
- Docker and Docker Compose
- Google Gemini API Key

## Setup

1. Copy `.env` file and add your Gemini API Key:
   ```bash
   GEMINI_API_KEY=your_key_here
   ```

2. Start the services using Docker Compose:
   ```bash
   docker-compose up --build
   ```

3. Access the application:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - ML Service API: `http://localhost:8000`

## Architecture
- **Frontend**: React, Vite, TailwindCSS, Framer Motion, React-Leaflet
- **Backend**: Node.js, Express, Socket.io
- **ML Services**: Python, FastAPI, Gemini AI, SentenceTransformers
- **Database**: PostgreSQL (Containerized)
