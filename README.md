# DeclutterList AI: Real Estate Listing Photo Clutter Remover

An AI-powered full-stack web application designed for real estate photographers, agents, and listing managers to remove temporary movable clutter (boxes, bags, clothes, shoes, toys, bottles, cables, trash) while preserving the actual room geometry, wall boundaries, floor textures, and permanent furniture (sofas, tables, cabinetry).

> **Important Real Estate Listing Standard:** This is strictly an object removal application, **not** virtual staging. It does not redesign interiors, swap furniture styles, change wall colors, or invent structural details.

---

## Key Features

1. **Text-Conditioned Clutter Detection**: Grounding DINO Tiny identifies clutter items with confidence scores and bounding boxes.
2. **Interactive Selection & Protection**: Permanent furniture (sofas, dining sets) are protected by default; users select specific clutter objects.
3. **Pixel-Level Segmentation**: SAM 2 converts bounding boxes into fine-grained segmentation masks.
4. **Manual Canvas Editor**: Full brush and eraser tools with adjustable brush sizes, zoom, pan, and mask clearing for manual corrections.
5. **Edge & Shadow Refinement**: OpenCV morphological filtering and dilation remove noisy specks and include object drop-shadows.
6. **High-Fidelity Inpainting**: LaMa (Large Mask Inpainting) reconstructs the hidden background while maintaining perspective and lighting.
7. **Before / After Comparison**: Interactive draggable comparison slider and side-by-side verification modes.
8. **Listing-Ready Export**: High-resolution PNG download retaining exact original image dimensions.
9. **Project History & Persistence**: Dual database support (MongoDB with automatic local JSON/disk fallback).

---

## Architecture & Technology Stack

```
DeclutterList AI/
├── backend/
│   ├── main.py                     # FastAPI application entrypoint & static routing
│   ├── config.py                   # Pydantic configuration & env vars
│   ├── routes/
│   │   ├── detection.py            # POST /api/upload, POST /api/detect
│   │   ├── segmentation.py         # POST /api/segment
│   │   ├── inpainting.py           # POST /api/remove-clutter, POST /api/process
│   │   └── history.py              # GET /api/history, GET /api/history/{id}
│   ├── services/
│   │   ├── detector.py             # Grounding DINO Tiny detection service
│   │   ├── segmenter.py            # SAM 2 Small segmentation service
│   │   ├── inpaint.py              # Big-LaMa neural inpainting service
│   │   ├── image_processing.py     # OpenCV mask dilation, noise removal, combining
│   │   └── storage.py              # File storage abstraction & validation
│   ├── database/
│   │   ├── connection.py           # MongoDB connector with local storage fallback
│   │   └── models.py               # Pydantic project data models
│   ├── schemas/                    # Request & response Pydantic schemas
│   └── tests/                      # Automated pytest integration test suites
│
├── frontend/
│   ├── src/
│   │   ├── components/             # Reusable UI & editor components
│   │   │   ├── Navbar.jsx          # Header navigation & engine status pill
│   │   │   ├── ComparisonSlider.jsx# Draggable before/after comparison slider
│   │   │   ├── ImageCanvas.jsx     # Interactive brush/eraser & box overlay canvas
│   │   │   ├── DetectionPanel.jsx  # Object list, confidence scores, selection toggles
│   │   │   ├── ProcessingLoader.jsx# Staged pipeline progress modal
│   │   │   ├── ImageUploader.jsx   # Drag-and-drop file upload zone
│   │   │   └── ProjectCard.jsx     # Project history thumbnail card
│   │   ├── pages/                  # Route views
│   │   │   ├── Landing.jsx         # Professional SaaS landing page
│   │   │   ├── Dashboard.jsx       # Overview, metrics & quick upload
│   │   │   ├── Editor.jsx          # Professional clutter editing workspace
│   │   │   ├── Result.jsx          # Comparison slider & download view
│   │   │   └── History.jsx         # Project history & search
│   │   └── services/api.js         # Axios API client
│   └── package.json
└── docs/
    └── EVALUATION.md               # Pipeline quality & failure case evaluation
```

---

## Four-Member Team Structure

- **Member 1 (Frontend)**: React, Tailwind CSS, Image Canvas brush/eraser engine, Comparison slider, Navigation & Views.
- **Member 2 (Object Detection)**: Grounding DINO Tiny integration, text prompts, confidence scoring, bounding box normalization.
- **Member 3 (Segmentation & Inpainting)**: SAM 2 Small mask generation, Big-LaMa inpainting, mask quality & edge refinement.
- **Member 4 (Backend & Integration)**: FastAPI REST endpoints, OpenCV preprocessing, MongoDB / local storage adapter, testing & deployment.

---

## Model Development & Fallback Strategy

Each AI service module supports configurable operation modes (`mock` or `real`):

```bash
# In backend/.env:
DETECTION_MODE=mock      # or 'real' (Grounding DINO Tiny)
SEGMENTATION_MODE=mock   # or 'real' (SAM 2 Small)
INPAINTING_MODE=mock     # or 'real' (Big-LaMa)
DEVICE=auto              # 'auto', 'cpu', 'cuda', 'mps'
```

- When running in `mock` mode, the backend uses realistic deterministic bounding boxes and high-fidelity OpenCV Navier-Stokes/Telea inpainting so integration and frontend development proceed smoothly without requiring heavy GPU weights.
- When set to `real`, weights are automatically downloaded from Hugging Face (`IDEA-Research/grounding-dino-tiny`, `facebook/sam2-hiera-small`, `smartywu/big-lama`).

---

## Getting Started

### Prerequisites
- Python 3.10+ (or Python 3.13)
- Node.js 18+ and npm

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Activate virtual environment
source venv/bin/activate   # On Windows: venv\Scripts\activate

# Install dependencies (if not already installed)
pip install -r requirements.txt

# Run backend server
python main.py
# Or with uvicorn:
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
The backend API will be available at `http://localhost:8000`.
Health endpoint: `http://localhost:8000/health`.
Swagger documentation: `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (if not already installed)
npm install

# Start Vite dev server
npm run dev
```
The frontend interface will be available at `http://localhost:5173`.

---

## Running Automated Tests

Run the complete test suite:

```bash
PYTHONPATH=. ./backend/venv/bin/pytest backend/tests -v
```

All 6 test suites cover:
- Health check & model status (`test_health.py`)
- Image upload & validation
- Grounding DINO clutter detection (`test_detection.py`)
- SAM 2 box segmentation & OpenCV mask dilation (`test_segmentation.py`)
- Manual mask inpainting MVP (`test_inpainting_mvp.py`)
- Complete end-to-end multi-stage pipeline (`test_complete_pipeline.py`)
- MongoDB & storage history endpoints (`test_history.py`)

---

## API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Backend and AI model status |
| `POST` | `/api/upload` | Upload and validate room photograph |
| `POST` | `/api/detect` | Identify clutter with Grounding DINO |
| `POST` | `/api/segment` | Convert bounding boxes to SAM 2 masks |
| `POST` | `/api/remove-clutter` | Reconstruct image with manual or saved mask |
| `POST` | `/api/process` | End-to-end multi-stage clutter removal |
| `GET` | `/api/history` | List previous project history |
| `GET` | `/api/history/{id}` | Retrieve specific project details |
| `GET` | `/api/download/{id}` | Secure high-res PNG image download |

---

## License & Compliance
- **Grounding DINO Tiny**: Apache 2.0
- **SAM 2 Small**: Apache 2.0
- **Big-LaMa**: Apache 2.0
- **Real Estate Disclosure**: AI reconstruction may differ from the actual appearance of hidden areas. Permanent structures, room dimensions, and architectural features are strictly preserved.
