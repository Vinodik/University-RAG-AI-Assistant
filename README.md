# University RAG AI Assistant
> **Enterprise-Grade AI-Powered University Academic Information Retrieval Platform**

The **University RAG AI Assistant** is a full-stack Retrieval-Augmented Generation platform built specifically for university students and administrators. It enables natural-language academic query processing grounded directly in official university documents (PDF, DOCX, TXT regulations, examination rules, syllabi, and circulars) with source citations.

---

## 🌟 Key Features

- **Grounded Conversational RAG**: Every answer is synthesized directly from retrieved official passages with verifiable source citations (`[Source 1: Document Title (Page X)]`).
- **Strict Anti-Hallucination**: Abstains from generating unverified claims if sufficient context is unavailable in the knowledge base.
- **Multiformat Document Pipeline**: Native extraction and semantic chunking for PDF (PyMuPDF), DOCX (`python-docx`), and TXT files with metadata preservation.
- **Local Vector Retrieval**: Persistent vector index with cosine similarity search and SentenceTransformers embeddings.
- **Google Gemini Integration**: Configurable Gemini model integration via Google GenAI SDK with fallback handlers.
- **Role-Based Access Control**: Student workspace vs. Admin workspace for managing institutional documents.
- **Interactive Source Panel**: Right-side drawer showing retrieved excerpts and one-click full document preview.
- **Modern Academic UI/UX**: Dark/Light mode, collapsible sidebar, multiline chat composer, drag-and-drop document attachments.

---

## 🏗️ Architecture Stack

### Frontend
- **Framework**: React 18 with Vite & TypeScript (strict typing)
- **Styling**: Tailwind CSS & Lucide Icons
- **Markdown Rendering**: `react-markdown` & `remark-gfm`
- **Routing**: React Router v7

### Backend
- **Framework**: Python 3.11+ with FastAPI & Pydantic v2
- **Database**: SQLite with SQLAlchemy 2.0 ORM & enforced foreign keys
- **Security**: JWT authentication with SHA-256 salted password hashing
- **RAG Engine**: SentenceTransformers (`all-MiniLM-L6-v2`), local persistent vector index, Google Gemini API

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python 3.11+**
- **Node.js v18+ & npm**

---

### 1. Backend Setup

```bash
# Navigate to the backend directory
cd C:\Users\vinod\Downloads\University_RAG_AI_Assistant\backend

# Install dependencies (if not already installed)
pip install -r requirements.txt
```

#### Run Backend Server:
You can start the backend using either of these two commands from `backend/`:

```bash
python app/main.py
```
*or*
```bash
uvicorn app.main:app --reload --port 8000
```
*The FastAPI backend will start on `http://localhost:8000`.*
*Database tables and default demo accounts will be initialized automatically on startup.*

---

### 2. Frontend Setup

```bash
# Navigate to the frontend directory
cd C:\Users\vinod\Downloads\University_RAG_AI_Assistant\frontend

# Install dependencies (if not already installed)
npm install

# Start Vite development server
npm run dev
```
*The React frontend will start on `http://localhost:3000`.*

---

## 🔑 Demo Login Credentials

The application comes pre-seeded with instant demo accounts:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Student** | `student@university.edu` | `student123` | Student Chat & Personal Knowledge Base |
| **Admin** | `admin@university.edu` | `admin123` | Student Chat + Institutional Document Management + System Metrics |

---

## 🧪 Running Automated Tests

Run backend unit and integration tests with PyTest:

```bash
cd backend
python -m pytest tests/test_api.py
```

Run frontend build and linting check:

```bash
cd frontend
npm run build
```

---

## 📄 License
Released under the MIT License.
