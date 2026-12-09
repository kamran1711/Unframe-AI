<div align="center">

<img src="docs/assets/unframe-ai-banner.jpg" alt="Unframe AI — AI-Powered Property Photo Restoration & Clutter Removal" width="100%" />

<br />
<br />

# Unframe AI

**AI-Powered Property Photo Restoration, Clutter Removal & Listing Studio**

*Transform cluttered property photographs into clean, listing-ready visuals while preserving original room geometry, architectural details, and native resolution.*

<p>
  <a href="https://unframe-ai-web.vercel.app"><strong>Live App</strong></a>
  &nbsp;·&nbsp;
  <a href="https://unframe-ai-api-production.up.railway.app/health"><strong>API Health</strong></a>
  &nbsp;·&nbsp;
  <a href="#api-documentation"><strong>API Reference</strong></a>
  &nbsp;·&nbsp;
  <a href="#installation-and-local-setup"><strong>Local Setup</strong></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-18.3-111114?style=flat-square&logo=react&logoColor=E6005A" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5.4-111114?style=flat-square&logo=vite&logoColor=E6005A" alt="Vite 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-111114?style=flat-square&logo=tailwindcss&logoColor=E6005A" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/FastAPI-0.115+-111114?style=flat-square&logo=fastapi&logoColor=E6005A" alt="FastAPI" />
  <img src="https://img.shields.io/badge/LaMa-ONNX-111114?style=flat-square&logo=onnx&logoColor=E6005A" alt="LaMa ONNX" />
  <img src="https://img.shields.io/badge/OpenCV-Headless-111114?style=flat-square&logo=opencv&logoColor=E6005A" alt="OpenCV" />
  <img src="https://img.shields.io/badge/Supabase-Auth_%26_Postgres-111114?style=flat-square&logo=supabase&logoColor=E6005A" alt="Supabase" />
  <img src="https://img.shields.io/badge/Vercel-Frontend-111114?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  <img src="https://img.shields.io/badge/Railway-Backend-111114?style=flat-square&logo=railway&logoColor=white" alt="Railway" />
</p>

</div>

---

## Table of Contents

- [Product Overview](#product-overview)
- [Product Showcase](#product-showcase)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [AI Processing Pipeline](#ai-processing-pipeline)
- [Deployment](#deployment)
- [Testing](#testing)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)
- [Acknowledgements](#acknowledgements)

---

## Product Overview

Preparing property photographs for real estate listings, short-term rentals, and e-commerce catalogs is traditionally slow and manual. Photographers and agents routinely spend hours in desktop retouching tools removing everyday distractions—cardboard boxes, cables, laundry, stray bottles, vehicles, or background passersby—or scheduling reshoots when rooms are not fully staged.

**Unframe AI** streamlines that workflow in the browser:

- **Targeted Clutter Removal**: Detects movable objects or accepts precision brush/point masks and reconstructs the occluded background without altering walls, flooring, or permanent fixtures.
- **Resolution & Lighting Preservation**: Processes localized crops around masked regions, applies CIE-L\*a\*b\* color harmonization and surface-aware texture refinement, and guarantees unmasked pixels remain untouched.
- **All-in-One Listing Toolkit**: Combines object erasure, document perspective scanning (with multi-page PDF export), batch ZIP packaging, 4K Lanczos4 upscaling, QR mobile transfer, and listing copy generation in a single studio.

**Intended Users**: Real estate photographers, property managers, brokerage marketing teams, Airbnb/hospitality hosts, and e-commerce sellers.

---

## Product Showcase

### Before & After Reconstruction

<table>
  <thead>
    <tr>
      <th align="center">Original Photograph (Before)</th>
      <th align="center">Unframe AI Output (After)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" width="50%">
        <img src="frontend/public/assets/images/before-6084951f6d9d-960.webp" alt="Original cluttered photograph before Unframe AI" width="100%" />
      </td>
      <td align="center" width="50%">
        <img src="frontend/public/assets/images/after-compare-769ca13526af-960.webp" alt="Cleaned photograph after Unframe AI reconstruction" width="100%" />
      </td>
    </tr>
    <tr>
      <td align="center" width="50%">
        <img src="frontend/public/assets/images/1-before-85afcd51ab8a-800.webp" alt="Before object removal sample" width="100%" />
      </td>
      <td align="center" width="50%">
        <img src="frontend/public/assets/images/1-after-52cc48f2f745-800.webp" alt="After object removal sample" width="100%" />
      </td>
    </tr>
  </tbody>
</table>

### Batch Photo Workspace

<div align="center">
  <img src="frontend/public/assets/images/batch-editor-en.webp" alt="Unframe AI Batch Photo Editor Showcase" width="85%" />
</div>

> **Screenshot Note**: The assets above are verified product sample assets bundled in `frontend/public/assets/images/`. Dedicated live UI screenshots of the `/editor` canvas and `/dashboard` asset vault can be added to `docs/assets/` after capturing your production session.

---

## Key Features

| Feature | What It Does | How It Works | Why It Matters |
| :--- | :--- | :--- | :--- |
| **Clutter & Object Removal** | Removes unwanted movable objects, crowds, and blemishes from photos. | Combines manual brush/eraser masks or detected bounding boxes with **Big-LaMa ONNX** (`lama_fp32.onnx`) inpainting and OpenCV fallback. | Turns messy room shots into clean visuals in seconds without desktop retouching. |
| **Zero-Shot Detection & Point-to-Select** | Automatically locates clutter items or isolates an object on a single click. | Uses **Grounding DINO Tiny** (`IDEA-Research/grounding-dino-tiny`) for text-prompted boxes and **SAM 2** / **GrabCut** for mask extraction. | Eliminates tedious manual lassoing around complex edges. |
| **Color & Texture Refinement** | Matches lighting and surface grain inside the reconstructed patch. | Applies CIE-L\*a\*b\* color calibration (`color_correction.py`) and surface-aware texture refinement (`texture_refinement.py`). | Prevents flat, smudged, or color-shifted patches on hardwood, tile, or walls. |
| **Interactive Studio Canvas** | Provides full manual control over masks and result verification. | Dual-layer HTML5 canvas (`ImageCanvas.jsx`) with brush, eraser, Magic Wand, zoom/pan, and a draggable `ComparisonSlider.jsx`. | Lets editors fine-tune masks and inspect before/after quality pixel by pixel. |
| **Photo-to-Scan & PDF Export** | Converts photographed documents, floor plans, or receipts into flat scans. | Detects 4-point contours, rectifies perspective, removes shadows (`document_scanner.py`), and compiles multi-page PDFs. | Replaces separate mobile scanning apps during property walkthroughs. |
| **Batch Processing & ZIP Export** | Packages multiple processed studio photos for one-click download. | Streams selected uploaded/output assets into a compressed archive via `POST /api/batch/zip`. | Saves time when delivering full property photo sets. |
| **4K Upscaling & Multi-Format Export** | Exports high-resolution assets ready for MLS, web, or print. | Upscales up to 3840px using Lanczos4 interpolation + unsharp contrast clarity (`POST /api/upscale`) and supports PNG/JPG/WEBP export. | Preserves crisp detail across listing portals. |
| **QR Mobile Companion** | Transfers cleaned images directly from desktop to a smartphone. | `QrCodeModal.jsx` requests a short-lived HMAC-SHA256 signed download token (`POST /api/files/sign-download`) and encodes `/mobile-download?id=...&token=...`. | Enables instant mobile sharing without exposing private file endpoints. |
| **AI Vision Assistant & Listing Copy** | Answers cleanup questions, generates listing copy, and previews virtual staging. | Backend `/api/ai/chat`, `/api/ai/generate-listing`, and `/api/ai/virtual-stage` endpoints (`vision_assistant.py`, `virtual_staging.py`). | Helps agents draft MLS, Airbnb, or Shopify copy alongside cleaned photos. |
| **Auth, Route Protection & Credit Ledger** | Secures user accounts, projects, and private downloads. | **Supabase Auth** + PostgreSQL RLS, `<ProtectedRoute>` guards, and fail-closed FastAPI JWT verification (`backend/services/auth.py`). | Protects user-owned photos and project history in production. |

---

## How It Works

```mermaid
flowchart LR
    A["1. Sign In / Sign Up<br/>(Supabase Auth)"] --> B["2. Upload Property Photo<br/>(JPG, PNG, WEBP)"]
    B --> C["3. Mask Target Areas<br/>(Brush, Magic Wand, or Detect)"]
    C --> D["4. Run Neural Pipeline<br/>(LaMa + LAB + Texture)"]
    D --> E["5. Compare & Inspect<br/>(Before/After Slider & Stages)"]
    E --> F["6. Export or Share<br/>(4K Download, PDF, ZIP, QR)"]
```

1. **Authenticate**: Visitors browse the landing page (`/`) and pricing (`/pricing`), then sign in (`/login`) or register (`/signup`) via Supabase Auth to access protected studio routes (`/dashboard`, `/editor`, `/result`, `/history`).
2. **Upload**: Users drag and drop or select a property photo (`POST /api/upload`, validated up to 20 MB in `detection.py`).
3. **Target Clutter**: Users either run text-prompted clutter detection (`POST /api/detect`), click an object for Magic Wand segmentation (`POST /api/segment-point`), or paint directly on the HTML5 mask canvas.
4. **Reconstruct**: The backend runs the 3-stage inpainting pipeline (`POST /api/remove-clutter` or `POST /api/process`) and saves intermediate stage previews (`lama_output`, `color_corrected`, `texture_refined`).
5. **Verify & Export**: Users inspect the result with the interactive comparison slider (`/result`), optionally upscale to 4K (`POST /api/upscale`), export as PNG/JPG/WEBP/PDF, or scan a signed QR code (`/mobile-download`).

---

## System Architecture

```mermaid
graph TB
    subgraph Client ["Frontend (React 18 + Vite + Tailwind CSS — Vercel)"]
        UI["Pages: Landing, Auth, Dashboard, Editor, Result, History"]
        Guards["ProtectedRoute + ProfileDropdown + AuthContext"]
        API["Axios Client (services/api.js) + Supabase Client (services/supabase.js)"]
    end

    subgraph AuthDB ["Supabase Cloud"]
        GoTrue["Supabase GoTrue Auth (JWT / Email Verification)"]
        PG["PostgreSQL (public.profiles, public.projects + RLS)"]
    end

    subgraph Backend ["Backend API (FastAPI + Uvicorn — Railway Docker)"]
        Router["REST Routers (/api/*, /health, /api/files/*, /api/download/*)"]
        AuthMW["Fail-Closed Auth & Signed Token Service (auth.py)"]
        Pipeline["AI & CV Services: Detector, Segmenter, LaMa Inpainter, Color/Texture Refiners, Doc Scanner"]
        Storage["Path-Guarded File Storage (uploads/, outputs/)"]
        DBAdapter["DatabaseManager (Supabase REST / MongoDB / Local JSON Fallback)"]
    end

    UI --> Guards --> API
    API -->|"GoTrue REST + PostgREST"| GoTrue
    API -->|"Bearer JWT + FormData"| Router
    Router --> AuthMW
    AuthMW -->|"Verify JWT / Credits"| GoTrue
    Router --> Pipeline
    Pipeline --> Storage
    Router --> DBAdapter
    DBAdapter --> PG
```

### Layer Responsibilities

- **Frontend Presentation & Routing (`frontend/src/`)**: Code-split React 18 SPA (`React.lazy` + `Suspense`) styled with Tailwind CSS (`#E6005A` primary accent, dark/light themes). `ProtectedRoute.jsx` blocks unauthenticated access to `/dashboard`, `/editor`, `/result`, and `/history`.
- **Auth & Session Layer (`AuthContext.jsx`, `supabase.js`)**: Restores and validates sessions via `/auth/v1/user`, handles email-verification redirects, synchronizes logouts across browser tabs via `storage` events, and attaches `Authorization: Bearer <token>` headers to API calls.
- **Backend API & Security (`backend/main.py`, `backend/services/auth.py`)**: FastAPI ASGI server enforcing configurable `CORS_ORIGINS`, mandatory JWT authentication in production (`ENVIRONMENT=production`), project ownership checks, path-traversal guards (`_safe_resolve`), and HMAC-SHA256 signed QR download tokens.
- **AI & Image Processing Services (`backend/services/`)**: Modular inference services supporting `real` and `mock` modes so local development can run on CPU or GPU while production runs LaMa ONNX neural inpainting.
- **Persistence (`backend/database/connection.py`, `supabase/`)**: Supports Supabase PostgreSQL via PostgREST, optional MongoDB (`motor`), and automatic local JSON fallback (`backend/data/projects_db.json`) for offline/test environments.

---

## Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18.3, React Router DOM 6.29, Vite 5.4, Tailwind CSS 3.4, Axios 1.7, Lucide React |
| **Backend** | Python 3.11 / 3.13, FastAPI 0.115+, Uvicorn, Pydantic 2.8+, HTTPX, Python-Multipart |
| **AI / Machine Learning** | LaMa ONNX (`Carve/LaMa-ONNX` / `lama_fp32.onnx` via `onnxruntime` & `huggingface-hub`), Grounding DINO Tiny (`IDEA-Research/grounding-dino-tiny`), SAM 2 (`facebook/sam2-hiera-small`) |
| **Image Processing** | OpenCV (`opencv-python-headless`), Pillow (`PIL`), NumPy |
| **Database & Auth** | Supabase Auth (GoTrue), Supabase PostgreSQL (RLS + SQL triggers), MongoDB (`motor`, optional), Local JSON fallback |
| **Infrastructure & Deployment** | Vercel (`frontend/vercel.json` SPA rewrites), Railway (`Dockerfile` + `railway.json`), Pytest |

---

## Project Structure

```text
Declutter AI/
├── backend/
│   ├── config.py                     # Environment config, CORS, fail-closed production flags
│   ├── main.py                       # FastAPI entrypoint, health check, secured file/download routes
│   ├── requirements.txt              # Python backend dependencies
│   ├── database/
│   │   ├── connection.py             # DatabaseManager (Supabase, MongoDB, local JSON fallback)
│   │   └── models.py                 # Pydantic ProjectRecord schema
│   ├── routes/
│   │   ├── ai_assistant.py           # /api/ai/chat, /api/ai/generate-listing, /api/ai/virtual-stage
│   │   ├── batch_ops.py              # /api/batch/zip
│   │   ├── detection.py              # /api/upload, /api/detect
│   │   ├── document_scan.py          # /api/scan/process, /api/scan/export-pdf
│   │   ├── history.py                # /api/history, /api/history/{project_id}
│   │   ├── inpainting.py             # /api/remove-clutter, /api/process, /api/upscale
│   │   └── segmentation.py           # /api/segment, /api/segment-point
│   ├── schemas/                      # Pydantic request/response schemas
│   ├── services/
│   │   ├── auth.py                   # Supabase JWT validation, credit deduction, signed QR tokens
│   │   ├── color_correction.py       # CIE-L*a*b* color harmonization
│   │   ├── detector.py               # Grounding DINO Tiny + mock mode
│   │   ├── document_scanner.py       # 4-corner perspective correction & PDF export
│   │   ├── image_processing.py       # Mask dilation, refinement, OpenCV Telea fallback
│   │   ├── inpaint.py                # 3-stage LaMa ONNX inpainting pipeline
│   │   ├── segmenter.py              # SAM 2 + GrabCut fallback
│   │   ├── storage.py                # Path-traversal-guarded upload/output storage
│   │   ├── texture_refinement.py     # Surface-aware texture blending
│   │   ├── virtual_staging.py        # Curated staging overlay service
│   │   └── vision_assistant.py       # Prompt-driven cleanup & listing copy generator
│   └── tests/                        # Pytest automated test suite (14 test modules)
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                   # Vercel SPA fallback rewrite configuration
│   ├── vite.config.js
│   ├── public/assets/                # Product images, icons, robots.txt, sitemap.xml
│   └── src/
│       ├── App.jsx                   # Code-split router + global Auth/Upgrade/Account modals
│       ├── components/               # Navbar, ProfileDropdown, ProtectedRoute, ImageCanvas, Modals
│       ├── context/                  # AuthContext, ThemeContext
│       ├── pages/                    # Landing, Auth, Dashboard, Editor, Result, History, Pricing, etc.
│       └── services/                 # api.js (Axios + auth interceptor), supabase.js
├── supabase/
│   ├── supabase_schema.sql           # Initial tables, triggers, RLS, and storage setup
│   └── supabase_security_hardening.sql # Hardened RLS, billing-column trigger, private storage
├── docs/
│   ├── ADVANCED_REFINEMENT.md        # Color & texture refinement architecture notes
│   ├── EVALUATION.md                 # Pipeline quality & failure-case evaluation
│   ├── Unframe_AI_Comprehensive_Project_Analysis.pdf
│   └── assets/unframe-ai-banner.jpg  # README hero banner
├── scripts/
│   └── generate_master_report.py     # ReportLab PDF technical report generator
├── Dockerfile                        # Production container image for Railway backend
├── railway.json                      # Railway builder & /health check configuration
├── start_backend.sh                  # Local backend launch script
├── start_frontend.sh                 # Local frontend launch script
├── .env.example                      # Root environment template
└── .gitignore                        # Excludes .env*, venv, node_modules, dist, uploads/outputs
```

---

## Installation and Local Setup

### Prerequisites

- **Node.js** `18+` (tested with Node `v20.20.0`) and `npm`
- **Python** `3.10+` (tested with Python `3.11` / `3.13`)
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/kamran1711/Unframe-AI.git
cd Unframe-AI
```

### 2. Backend Setup

```bash
python3 -m venv backend/venv
source backend/venv/bin/activate
pip install -r backend/requirements.txt
# Optional for real LaMa ONNX neural inpainting:
pip install huggingface-hub onnxruntime
```

Configure `backend/.env` from the template:

```bash
cp backend/.env.example backend/.env
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
cd ..
```

### 4. Run Locally

Start the backend (`http://localhost:8000`) and frontend (`http://localhost:5173`) in separate terminals:

```bash
# Terminal 1 — FastAPI backend
./start_backend.sh
```

```bash
# Terminal 2 — Vite React frontend
./start_frontend.sh
```

- **Web App**: `http://localhost:5173`
- **Swagger API Docs**: `http://localhost:8000/docs`
- **Health Check**: `http://localhost:8000/health`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Purpose | Required | Example Placeholder |
| :--- | :--- | :--- | :--- |
| `HOST` | Bind host for Uvicorn | No | `0.0.0.0` |
| `PORT` | Bind port for Uvicorn | No | `8000` |
| `ENVIRONMENT` | `development` or `production` (`production` forces mandatory auth) | Yes | `development` |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins | Yes | `http://localhost:5173` |
| `REQUIRE_AUTH` | Enforce JWT auth in non-production environments | No | `false` |
| `DOWNLOAD_TOKEN_SECRET` | HMAC-SHA256 secret for QR download tokens | Yes (Prod) | `replace-with-long-random-secret` |
| `DOWNLOAD_TOKEN_TTL_SECONDS` | QR download token lifetime in seconds | No | `600` |
| `MAX_UPLOAD_SIZE_MB` | Maximum allowed upload size in MB | No | `25` |
| `DETECTION_MODE` | `mock` or `real` (Grounding DINO Tiny) | No | `mock` |
| `SEGMENTATION_MODE` | `mock` (GrabCut) or `real` (SAM 2) | No | `mock` |
| `INPAINTING_MODE` | `mock` (OpenCV Telea) or `real` (LaMa ONNX) | No | `real` |
| `DEVICE` | Inference device (`auto`, `cpu`, `cuda`, `mps`) | No | `auto` |
| `SUPABASE_URL` | Supabase project URL | Yes (Prod) | `https://your-project-id.supabase.co` |
| `SUPABASE_KEY` | Supabase anon/public key | Yes (Prod) | `your-supabase-anon-key` |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend-only privileged key for server-side DB & credit updates | Yes (Prod) | `your-supabase-service-role-key` |
| `USE_LOCAL_DB_FALLBACK` | Fall back to `backend/data/projects_db.json` if DB unreachable | No | `true` |

### Frontend (`frontend/.env`)

| Variable | Purpose | Required | Example Placeholder |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Base URL of the FastAPI backend | Yes | `http://localhost:8000` |
| `VITE_SUPABASE_URL` | Supabase project URL | Yes | `https://your-project-id.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/publishable key (never use service-role key here) | Yes | `your-supabase-anon-key` |

---

## API Documentation

> In `production` mode (`ENVIRONMENT=production` or `REQUIRE_AUTH=true`), all `/api/*` endpoints below (except `/health` and `/api/system/network-info`) require `Authorization: Bearer <supabase_jwt>` (or a valid `?token=` for `/api/files/*` and `/api/download/*`). Missing/invalid tokens return `401`; cross-user access returns `403`.

### System & File Serving (`backend/main.py`)

| Method | Endpoint | Purpose | Parameters / Body | Response / Error Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service, model, and DB health check | None | `200` JSON with `status`, `environment`, `models`, `database` |
| `GET` | `/api/system/network-info` | Detect LAN IP for local QR pairing | None | `200` JSON `{ "lan_ip": "..." }` |
| `POST` | `/api/files/sign-download` | Issue short-lived signed QR download token | Form: `resource_id`, `scope` | `200` `{ "token", "expires_in", "expires_at", "signed_download_url" }`; `401`/`403` |
| `GET` | `/api/files/upload/{image_id}` | Serve uploaded source image | Path `image_id`; Header or `?token=` | `200` image file; `401`/`403`/`404` |
| `GET` | `/api/files/output/{output_id}` | Serve processed output or mask image | Path `output_id`; Header or `?token=` | `200` image file; `401`/`403`/`404` |
| `GET` | `/api/download/{project_or_output_id}` | Download final project or output asset | Path ID; Header or `?token=` | `200` file download (`Content-Disposition: attachment`); `401`/`403`/`404` |

### Detection, Segmentation & Inpainting

| Method | Endpoint | Purpose | Parameters / Body | Response / Error Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/upload` | Upload property image (`JPG`, `JPEG`, `PNG`, `WEBP`, ≤20 MB) | Multipart `file` | `200` `{ "image_id", "filename", "width", "height", ... }`; `400` on bad type/size |
| `POST` | `/api/detect` | Detect clutter objects in an uploaded image | Form: `image_id`, `custom_prompt`, `box_threshold`, `text_threshold` | `200` `DetectionResponse` with bounding boxes & confidence |
| `POST` | `/api/segment` | Convert bounding boxes into a combined binary mask | Form: `image_id`, `boxes_json`, `dilation_pixels` | `200` `{ "image_id", "mask_id", "mask_url", "items_count" }`; `400`/`404` |
| `POST` | `/api/segment-point` | Point-to-select segmentation at normalized `(x, y)` | Form: `image_id`, `point_x`, `point_y`, `dilation_pixels` | `200` `{ "image_id", "mask_id", "mask_url", "bounds", "click" }` |
| `POST` | `/api/remove-clutter` | Run 3-stage inpainting pipeline from a mask | Form: `image_id`, `mask_file` or `mask_id`, `dilation_pixels`, refinement options | `200` with `output_image_url`, `intermediate_urls`, `quality_metrics`; `400`/`402`/`404` |
| `POST` | `/api/process` | End-to-end box segmentation + 3-stage inpainting | Form: `image_id`, `selected_boxes_json`, refinement options | `200` with `output_image_url`, `mask_image_url`, `intermediate_urls`, `quality_metrics` |
| `POST` | `/api/upscale` | Upscale result up to 4K (`3840px`) with Lanczos4 | Form: `image_id`, `scale_factor`, `target_width`, `enhance_clarity` | `200` upscaled image metadata & URL |

### Document Scan, Batch Export, History & AI Assistant

| Method | Endpoint | Purpose | Parameters / Body | Response / Error Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/scan/process` | Perspective-correct and clean a document photo | Form: `image_id`, `mode`, `auto_perspective` | `200` `{ "status", "scan_id", "scanned_url", "metadata" }`; `404` |
| `POST` | `/api/scan/export-pdf` | Compile scanned photos into a multi-page PDF | Form: `image_ids` (list) | `200` streaming `application/pdf`; `404` |
| `POST` | `/api/batch/zip` | Bundle multiple images into a ZIP download | Form: `image_ids` (list), `filenames` (optional) | `200` streaming `application/zip`; `400` |
| `GET` | `/api/history` | List user-scoped projects | Query: `limit` (default `50`) | `200` array of project summaries |
| `GET` | `/api/history/{project_id}` | Fetch project metadata and asset URLs | Path: `project_id` | `200` project details; `403`/`404` |
| `DELETE` | `/api/history/{project_id}` | Delete a project record | Path: `project_id` | `200` confirmation; `403`/`404` |
| `POST` | `/api/ai/chat` | Conversational cleanup recommendations | Form: `image_id`, `message` | `200` assistant response JSON |
| `POST` | `/api/ai/generate-listing` | Generate SEO listing title, bullets, and description | Form: `image_id`, `platform`, `scene_prompt`, `feature_text` | `200` generated copy JSON |
| `POST` | `/api/ai/virtual-stage` | Preview virtual staging item placement in a masked area | Form: `image_id`, `staging_item`, `mask_file`/`mask_id`/`bounds_json` | `200` staged preview metadata |

---

## AI Processing Pipeline

Unframe AI's core inpainting engine (`backend/services/inpaint.py`) executes a deterministic **3-stage reconstruction pipeline** after mask generation:

1. **Input & Mask Refinement (`image_processing.py`)**:
   - Reads the source photograph at native resolution and aligns the binary mask.
   - Applies morphological dilation (`dilation_pixels`) to absorb object edges and cast drop-shadows.
2. **Stage 1 — Base Neural Inpainting (`LamaInpainter`)**:
   - In `real` mode, downloads and loads `Carve/LaMa-ONNX` (`lama_fp32.onnx`) via `onnxruntime`.
   - Extracts connected mask regions (`_get_connected_regions`), crops localized `512×512` context patches around each object to minimize downsampling blur, runs ONNX inference, and blends edges via Euclidean distance feathering (`cv2.distanceTransform`).
   - Falls back to OpenCV Telea inpainting when `INPAINTING_MODE=mock` or if ONNX initialization fails.
3. **Stage 2 — CIE-L\*a\*b\* Color Correction (`color_correction.py`)**:
   - Harmonizes luminance and chromaticity inside the inpainted mask against surrounding unmasked pixels (`color_correction_strength`, default `0.3`) and reports `delta_e_before` / `delta_e_after` metrics.
4. **Stage 3 — Surface-Aware Texture Refinement (`texture_refinement.py`)**:
   - Refines high-frequency surface texture (`auto`, wood, tile, wall, fabric) inside the mask (`texture_refinement_strength`, default `0.25`) while **strictly restoring 100% of unmasked pixels** (`final_bgr[refined_mask == 0] = cv_img[refined_mask == 0]`).

---

## Deployment

| Environment | Frontend | Backend | Database & Auth |
| :--- | :--- | :--- | :--- |
| **Local Development** | `vite` dev server (`http://localhost:5173`) | `uvicorn` (`http://localhost:8000`, `REQUIRE_AUTH=false`) | Supabase Auth or local JSON fallback |
| **Production** | **Vercel** (`unframe-ai-web.vercel.app`, `rootDirectory: frontend`, [`frontend/vercel.json`](frontend/vercel.json)) | **Railway** (`unframe-ai-api-production.up.railway.app`, [`Dockerfile`](Dockerfile), [`railway.json`](railway.json)) | **Supabase** (`supabase/supabase_schema.sql` + `supabase/supabase_security_hardening.sql`) |

### Database Migration Setup

Run both SQL scripts in **Supabase Dashboard → SQL Editor** (non-destructive and idempotent):
1. [`supabase/supabase_schema.sql`](supabase/supabase_schema.sql) — creates `public.profiles`, `public.projects`, signup profile trigger, and `project-assets` bucket.
2. [`supabase/supabase_security_hardening.sql`](supabase/supabase_security_hardening.sql) — hardens RLS policies, prevents client-side credit/tier tampering via `protect_profile_billing_columns()`, restricts `claim_guest_projects()`, and locks down `project-assets` as a private bucket.

---

## Testing

### Backend Automated Suite (`pytest`)

35 tests are collected across 14 test modules in `backend/tests/`:

```bash
PYTHONPATH=. ./backend/venv/bin/pytest backend/tests
```

Security-focused tests (fail-closed production auth, CORS allowlist, invalid/expired JWT rejection, unreachable Supabase handling, cross-user project/file denial, and signed QR token expiry/scope checks):

```bash
PYTHONPATH=. ./backend/venv/bin/pytest backend/tests/test_security_auth.py -v
```

### Frontend Production Build

```bash
cd frontend && npm run build
```

---

## Roadmap

- **Implemented**:
  - Dual-canvas manual brush, eraser, Magic Wand point segmentation, and interactive before/after slider.
  - 3-stage LaMa ONNX + CIE-L\*a\*b\* color correction + texture refinement pipeline.
  - Photo-to-scan perspective rectification, multi-page PDF export, 4K Lanczos4 upscaling, and batch ZIP export.
  - Supabase Auth (signup with email verification redirect, login, cross-tab sync, protected routes, profile management).
  - Fail-closed production auth middleware, path-traversal guards, and HMAC-SHA256 signed QR mobile downloads.
  - Vercel frontend + Railway Docker backend deployments.
- **Configurable / Requires Production Keys**:
  - Enabling `DETECTION_MODE=real` and `SEGMENTATION_MODE=real` on GPU-equipped instances for full Grounding DINO + SAM 2 inference (currently `mock` by default on CPU/Hobby containers).
  - Applying `supabase/supabase_security_hardening.sql` and adding `SUPABASE_SERVICE_ROLE_KEY` in production.
- **Planned Improvements**:
  - Live Stripe Checkout + webhook integration (currently simulated in `UpgradeModal.jsx`).
  - Asynchronous distributed worker queue (Redis/Celery) for large multi-photo batches.

---

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep changes focused and ensure secrets/environment files are never committed.
3. Run backend tests (`PYTHONPATH=. ./backend/venv/bin/pytest backend/tests`) and frontend build (`cd frontend && npm run build`) before opening a pull request.

---

## Security

- **Environment Isolation**: `.gitignore` excludes `.env`, `**/.env`, `.env.*`, `backend/uploads/*`, `backend/outputs/*`, and `backend/data/*`. Service-role credentials (`SUPABASE_SERVICE_ROLE_KEY`) belong strictly in `backend/.env` and are never bundled into the frontend.
- **Fail-Closed Production Auth**: Setting `ENVIRONMENT=production` forces mandatory Supabase JWT verification across private endpoints and rejects requests when auth services are unreachable.
- **File & Path Safety**: `StorageService._safe_resolve()` rejects path traversal characters and verifies resolved paths remain within `UPLOAD_DIR` / `OUTPUT_DIR`. Private downloads support short-lived, resource-scoped HMAC-SHA256 signed tokens.
- **Reporting Vulnerabilities**: Please open a private security advisory or contact the repository maintainer directly rather than filing public issues with exploit details.

---

## License

No license has been specified for this repository. All rights remain with the repository author unless a `LICENSE` file is added.

---

## Acknowledgements

- **Author & Maintainer**: Shaik Kamran Akmal ([@kamran1711](https://github.com/kamran1711))
- **Open-Source Models & Tools**: [LaMa](https://github.com/advimman/lama) (`Carve/LaMa-ONNX`), [Grounding DINO](https://github.com/IDEA-Research/GroundingDINO), [SAM 2](https://github.com/facebookresearch/sam2), [FastAPI](https://fastapi.tiangolo.com/), [React](https://react.dev/), [OpenCV](https://opencv.org/), and [Supabase](https://supabase.com/).
