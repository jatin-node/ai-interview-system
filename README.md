# AI Interview System

An AI-powered interview preparation platform that allows users to practise mock interviews based on their selected job role and difficulty level. The system generates interview questions, records user responses, and uses AI to evaluate answers and provide performance feedback.

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Python, FastAPI
- **Database:** MongoDB
- **AI/ML:** Google Gemini API, Sentence Transformers, scikit-learn, spaCy
- **Storage:** Cloudinary
- **Authentication:** JWT, Argon2

## Project Structure

```text
ai-interview-system/
├── app/                  # Frontend pages and routes
├── components/           # Reusable UI components
├── hooks/                # Custom React hooks
├── lib/                  # Shared utilities and API configuration
├── services/             # Frontend API services
├── types/                # TypeScript definitions
├── public/               # Static assets
├── backend/
│   ├── routers/          # API endpoints
│   ├── services/         # AI, evaluation and processing logic
│   ├── main.py           # FastAPI entry point
│   ├── database.py       # MongoDB connection
│   ├── auth.py           # Authentication utilities
│   └── requirements.txt  # Python dependencies
├── package.json
└── README.md
```

## Branch Information

- **main:** Primary branch containing the main project version.
- **Dtest:** Development and testing branch used for ongoing changes and verification.

To work on the development branch:

```bash
git switch Dtest
```

Changes should be committed and pushed to `Dtest`. The `main` branch remains separate and is updated only when changes are ready to be merged.

## Running Locally

### Prerequisites

- Node.js 20 or later
- Python 3.11
- MongoDB (local installation or MongoDB Atlas)
- Google Gemini API key
- Cloudinary account and credentials

### 1. Clone the Repository

```bash
git clone https://github.com/jatin-node/ai-interview-system.git
cd ai-interview-system
git switch Dtest
```

### 2. Backend Setup

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

Create a `.env` file inside the `backend` directory:

```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=ai_interview_system
SECRET_KEY=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend:

```bash
python main.py
```

Backend: `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

### 3. Frontend Setup

Open a new terminal in the project root:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: `http://localhost:3000`

## Notes

- Ensure MongoDB is running and accessible before starting the backend.
- Add your own API keys and credentials to the environment files.
- Never commit `.env` or `.env.local` files.
- Camera and microphone permissions are required for interview recording.
