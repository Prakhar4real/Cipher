# Cipher

Cipher is a full-stack AI study assistant that helps students organize their study materials, ask questions about uploaded PDFs, and receive answers with document and page references using Retrieval-Augmented Generation (RAG).

**[Live Demo](https://cipher-alpha-wine.vercel.app)**

---

## Features

- **Authentication:** JWT-based registration and login with hashed passwords.
- **Subject Workspaces:** Create, rename, and delete subject-specific workspaces.
- **PDF Uploads:** Upload PDF documents that are extracted, chunked, and converted into embeddings.
- **Grounded Chat:** Ask questions and receive answers based on relevant passages retrieved from uploaded study materials.
- **Source References:** View document names and page numbers associated with retrieved passages.
- **Chat History:** Create multiple chats within a subject, rename them, and revisit previous conversations.

---

## Screenshots

### Landing Page
![Cipher Landing Page](client/screenshots/landing-page.png)

### Dashboard
![Cipher Dashboard](client/screenshots/dashboard.png)

### Chat Interface
![Cipher Chat Interface](client/screenshots/chat-interface.png)

### Source References
![Cipher Source References](client/screenshots/source-references.png)

---

## How It Works

Cipher uses Retrieval-Augmented Generation (RAG) to generate answers based on the user's uploaded study materials.

### 1. Document Ingestion

When a student uploads a PDF:

```text
PDF Upload
    ↓
Supabase Storage
    ↓
Text Extraction
    ↓
Text Cleaning
    ↓
Page-aware Chunking
    ↓
Gemini Embeddings
    ↓
MongoDB Atlas
```

The extracted text is divided into smaller, overlapping chunks. Each chunk is converted into a vector embedding and stored in MongoDB alongside its document and page information.

### 2. Question Answering

When a student asks a question:

```text
Student Question
    ↓
Query Embedding
    ↓
MongoDB Atlas Vector Search
    ↓
Top 5 Relevant Chunks
    ↓
Context + Question → Gemini
    ↓
Generated Answer + Source References
```

Retrieval is restricted to documents belonging to the currently selected subject. The retrieved passages are provided to the generation model as context, with instructions to answer using the supplied material.

If the retrieved material does not provide sufficient information, Cipher is instructed to communicate that limitation rather than rely on its general knowledge.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7 |
| Styling | CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Vector Search | MongoDB Atlas Vector Search |
| File Storage | Supabase Storage |
| Embeddings | Google Gemini (`gemini-embedding-001`) |
| Answer Generation | Google Gemini (`gemini-3.5-flash-lite`) |
| PDF Processing | Multer, pdf-parse |
| Authentication | JWT, bcryptjs |
| Deployment | Vercel (Frontend), Render (Backend) |

---

## Design Decisions

- **Single database for application data and vectors:** MongoDB Atlas handles both application data and vector storage, avoiding the need to maintain a separate vector database.
- **Dedicated file storage:** Supabase Storage stores uploaded PDFs, while MongoDB handles application data and document metadata.
- **In-memory PDF processing:** Multer uses memory storage, avoiding dependence on the temporary filesystem of the deployed backend.
- **Subject-scoped retrieval:** Vector searches are filtered using document IDs belonging to the selected subject, preventing retrieval across unrelated subjects.
- **Persistent source references:** Retrieved source information is stored alongside chat messages, allowing previous answers to retain their references when a chat is reopened.

---

## Limitations

- **PDF limits:** Maximum file size is 10 MB, maximum document length is 100 pages, and maximum chunk count is 80.
- **Chunking:** Chunks target approximately 1,200 characters with 200 characters of overlap. Text-heavy documents may reach the chunk limit before reaching 100 pages.
- **No OCR:** Scanned or image-only PDFs are not supported.
- **Synchronous ingestion:** Document processing happens during the upload request, so the request remains open until ingestion finishes.
- **Source interpretation:** Displayed sources represent retrieved passages. Not every retrieved passage is necessarily used in the generated answer.
- **LLM reliability:** The model is instructed to answer only from the provided sources, but perfect grounding cannot be guaranteed. Important information should be verified against the original material.
- **Independent questions:** Previous chat messages are not included in the generation request. Each question is answered independently.
- **Testing and rate limiting:** Automated tests and rate limiting have not yet been implemented.

---

## Getting Started

### Prerequisites

- Node.js and npm
- A MongoDB Atlas cluster
- A Supabase project with a Storage bucket named `documents`
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Prakhar4real/Cipher.git
cd Cipher
```

### 2. Configure MongoDB Vector Search

In MongoDB Atlas, create a Vector Search index named `vector_index` on the `chunks` collection.

Use the following index definition:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 3072,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "documentId"
    }
  ]
}
```

### 3. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Start the development server:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

**Security Note:** Never commit your `.env` files or expose API keys, database credentials, or JWT secrets publicly.

### 4. Set Up the Frontend

Open a second terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

---

## API Overview

All endpoints except registration and login require JWT authentication.

| Resource | Endpoints |
|---|---|
| Authentication | `POST /api/auth/register` · `POST /api/auth/login` |
| Subjects | `GET, POST /api/subjects` · `GET, PUT, DELETE /api/subjects/:id` |
| Documents | `POST /api/documents` · `GET /api/documents/subject/:subjectId` · `GET, DELETE /api/documents/:id` |
| Chats | `POST /api/chats` · `GET /api/chats/subject/:subjectId` · `GET, PUT, DELETE /api/chats/:id` |
| Messages | `POST /api/chats/:chatId/messages` |

---

## Project Structure

```text
Cipher/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── config/
│       ├── context/
│       ├── pages/
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
│
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── server.js
│
└── README.md
```

---

## Project Showcase

For a complete walkthrough and additional screenshots:

**[View Project Showcase](https://drive.google.com/drive/folders/1RCvOh25JUZ8plh1T2hyWtkz0PokGhAF6?usp=sharing)**

The showcase includes:
- Complete application walkthrough demonstrating Cipher's core features.
- Additional application screenshots.
- Sample PDF used to demonstrate document-based question answering.