# 🚀 Quick Start Guide

Get your AI Interview System running in minutes!

## Prerequisites
- **Node.js 18+** (for Next.js frontend)
- **Python 3.8+** (for FastAPI backend)
- **MongoDB** (local install or [MongoDB Atlas](https://cloud.mongodb.com) cloud)

## Quick Setup

### 1. Install Frontend Dependencies
```bash
npm install
```

### 2. Start Frontend (Next.js)
```bash
npm run dev
```
👉 **Frontend:** http://localhost:3000

### 3. Start Backend (FastAPI)
- **Windows:** `cd backend && run.bat`
- **Linux/Mac:** `cd backend && ./run.sh`

👉 **Backend:** http://localhost:8000  
👉 **API Docs:** http://localhost:8000/docs

### 4. Setup MongoDB
- **Local:** Install MongoDB and start it (default: `mongodb://localhost:27017`)
- **Cloud:** Create Atlas cluster, get connection string, update `backend/.env`

## Test the App
1. Open http://localhost:3000
2. Register a new account
3. Login with your credentials
4. Access the protected dashboard

## Project Structure
```
ai-interview-system/
├── app/                 # Next.js pages
├── components/          # React components
├── backend/             # FastAPI server
│   ├── main.py         # API routes
│   ├── auth.py         # Authentication
│   └── requirements.txt
├── types/              # TypeScript types
└── services/           # API services
```

## Common Issues
- **Backend won't start:** Check Python venv and MongoDB connection
- **Frontend errors:** Ensure `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8000`
- **Registration fails:** Verify MongoDB is running and backend is accessible
- **CORS errors:** Backend allows localhost:3000 by default

## Next Steps
- Add interview session features
- Implement AI scoring
- Deploy to production

**Need help?** Check browser console (F12) and backend terminal for errors.
