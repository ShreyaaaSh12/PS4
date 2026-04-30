# 🌊 CrisisSync – Rapid Crisis Response System

> Transforming chaotic emergency reports into a single real-time operational picture for responders.

CrisisSync is an **AI-powered emergency coordination platform** designed to eliminate fragmented communication during crises in hospitality environments such as hotels, resorts, and convention centers.

The platform synchronizes **guest reports, staff alerts, and emergency response coordination** into a unified operational dashboard, enabling faster and more reliable decision-making during emergencies.

Built for the **Google Solutions Challenge 2026**, CrisisSync combines real-time communication, geospatial visualization, and AI-powered incident intelligence to help responders act faster and smarter.

---

# 🚨 Problem Statement

Emergency communication in hospitality environments is **fragmented and unreliable**.

During crises:

- Guests may send **texts, voice messages, or images**
- Staff rely on **radio communication or manual reporting**
- Emergency services receive **incomplete or delayed information**

This creates the **Communication Silo Effect**, where critical information remains isolated across separate channels.

Consequences include:

- Slow emergency response  
- Duplicate or conflicting incident reports  
- Lack of real-time situational awareness  

In large-scale emergencies, traditional emergency communication channels often **fail or become overloaded**, delaying critical response efforts.

---

# 💡 Our Solution

**CrisisSync** bridges the communication gap by transforming scattered emergency reports into a **single synchronized crisis intelligence system**.

The platform:

1. Collects incident reports through multiple input formats  
2. Uses AI to extract and structure incident data  
3. Automatically prioritizes and clusters similar events  
4. Displays incidents on a **live geospatial command dashboard**

This enables responders to immediately understand:

- What is happening  
- Where it is happening  
- How critical the situation is  

---

# 🚀 Key Features

## Multimodal Incident Capture

Users can submit incident reports through:

- Text  
- Voice messages  
- Images  

AI converts these reports into **structured emergency data**.

---

## AI Priority Engine

Each report is automatically categorized into severity levels:

- Low  
- Medium  
- High  
- Critical  

This ensures **life-threatening incidents receive immediate attention**.

---

## Intelligent Incident Clustering

Multiple people may report the same emergency event.

CrisisSync uses **semantic similarity detection** to merge duplicate reports into a **single unified incident**, reducing dashboard noise.

---

## Live Geospatial Dashboard

A **real-time operational dashboard** displays incidents on an interactive map.

Features include:

- Incident markers  
- Priority-based color coding  
- Live updates using WebSockets  
- Dark-mode command interface  

---

## Self-Healing Intelligence

A reputation-based verification system helps validate incoming reports using:

- Cross-confirmation  
- User credibility  
- Historical reporting patterns  

This improves **trust and accuracy during emergencies**.

---

# 📊 Why CrisisSync Matters

- **16,607 lives** were lost due to natural hazards globally in 2025  
- **90% of guests expect instant crisis communication**  
- Only **60% of venues are adequately prepared**

CrisisSync improves **situational awareness, coordination, and response speed** during emergencies.

---

# 🏗 System Architecture

CrisisSync follows a **cloud-native microservice architecture**.

### Frontend
- React.js  
- TypeScript  
- Leaflet.js  
- Tailwind CSS  

### Backend
- Node.js  
- Express.js  
- Socket.io  

### AI Microservice
- Python  
- FastAPI  
- Google Gemini API  
- SentenceTransformers  

### Database
- PostgreSQL  
- JSONB support for flexible incident storage  

### Deployment
- Docker containers  
- Google Cloud Run  

---

# ⚙️ System Workflow

1. User submits incident report (text, voice, image)

2. AI microservice processes the report  
   - Extracts structured incident details  
   - Assigns severity level  
   - Generates semantic embeddings  

3. Backend processes the incident  
   - Stores report in PostgreSQL  
   - Detects duplicates using similarity search  

4. Dashboard updates in real-time  
   - WebSockets push incident updates  
   - Map displays events and priority levels  

---

# 📂 Project Structure

```
CrisisSync/
│
├── frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── services/
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   └── websocket/
│
├── ai-service/
│   ├── main.py
│   ├── models/
│   └── clustering/
│
├── database/
│   └── schema.sql
│
├── docker/
│   └── docker-compose.yml
│
└── README.md
```

---

# 🔧 Installation

### Clone the Repository

```bash
git clone https://github.com/your-username/crisissync.git
cd crisissync
```

---

### Install Frontend Dependencies

```bash
cd frontend
npm install
```

---

### Install Backend Dependencies

```bash
cd backend
npm install
```

---

### Install AI Service Dependencies

```bash
cd ai-service
pip install -r requirements.txt
```

---

# ▶ Running the Project

### Run with Docker

```bash
docker-compose up --build
```

This will start:

- Frontend  
- Backend API  
- AI Microservice  
- PostgreSQL database  

---

# 🌍 Future Scope

## PMS Integration

Integration with hotel Property Management Systems to access:

- Guest occupancy data  
- Room locations  
- Staff assignments  

---

## Offline Resilience

Support for **peer-to-peer mesh networking** using:

- Bluetooth  
- Wi-Fi Direct  

This enables communication during **internet outages or disasters**.

---

## Multilingual Reporting

AI-powered translation will allow **international tourists to report emergencies in their native language**.

---

# 🎯 Use Cases

CrisisSync can be deployed in:

- Hotels and resorts  
- Cruise ships  
- Airports  
- Convention centers  
- Large corporate campuses  

---
