# Cipher — System Architecture

## 1. Project Overview

Cipher is a full-stack AI-powered study assistant that allows users to organize their study materials into subject-specific workspaces, upload PDF documents, and ask questions about their content.

It uses Retrieval-Augmented Generation (RAG) to retrieve relevant passages from uploaded documents and provide AI-generated answers with document and page references.

## 2. Technology Stack

### Frontend
- React 19
- Vite 8
- React Router 7
- React Markdown
- Remark GFM
- Three.js

### Backend
- Node.js
- Express 5
- JWT authentication
- bcryptjs for password hashing
- Multer for file uploads

### Database and Storage
- **MongoDB Atlas:** Stores users, subjects, documents, chunks, chats, and messages.
- **Mongoose:** MongoDB object modeling.
- **MongoDB Atlas Vector Search:** Performs similarity search over stored document embeddings.
- **Supabase Storage:** Stores uploaded PDF files.

### AI and Document Processing
- **PDF Extraction:** pdf-parse
- **Embeddings:** Google Gemini `gemini-embedding-001` (3072 dimensions).
- **LLM:** Google Gemini `gemini-3.5-flash-lite`.

### Deployment
- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **File Storage:** Supabase Storage

## 3. System Architecture

Cipher consists of three primary application layers:

1. **Frontend:** React application responsible for authentication, subject management, document uploads, chat interactions, and displaying AI responses.
2. **Backend:** Express API responsible for authentication, authorization, database operations, document ingestion, retrieval, and AI integration.
3. **External Services:** MongoDB Atlas, Supabase Storage, and Google Gemini provide database, file storage, embedding, and language-model capabilities.

### Data Ownership

| Service | Responsibility |
|---|---|
| React + Vite | User interface and client-side interactions |
| Express | API, authentication, authorization, and application logic |
| MongoDB Atlas | Application data, chunks, embeddings, and vector search |
| Supabase Storage | Raw PDF file storage |
| Google Gemini | Embedding generation and answer generation |

## 4. Authentication and User Flow

1. User visits the landing page.
2. User registers or logs in.
3. Backend validates credentials and issues a JWT.
4. Authenticated user accesses the dashboard.
5. User creates and manages subject-specific workspaces.
6. User uploads PDF documents within a subject.
7. Backend processes the uploaded document and indexes its content.
8. User creates or opens a chat within the subject.
9. User asks questions about uploaded documents.
10. Cipher retrieves relevant passages and generates an answer with source references.
11. Chat messages are stored and can be revisited later.

Protected API routes use JWT authentication middleware.

## 5. PDF Ingestion Pipeline

Document ingestion is initiated when an authenticated user uploads a PDF.

The current implementation processes the document synchronously within the upload request.

### Pipeline

```text
PDF Upload
    |
    v
Validate Request and Subject Ownership
    |
    v
Upload PDF to Supabase Storage
    |
    v
Create Document Record in MongoDB
    |
    v
Set Document Status: Processing
    |
    v
Download PDF from Supabase Storage
    |
    v
Extract Text Using pdf-parse
    |
    v
Clean Extracted Text
    |
    v
Page-aware Text Chunking
    |
    v
Generate Gemini Embeddings
    |
    v
Store Chunks and Embeddings in MongoDB
    |
    v
Set Document Status: Ready
    |
    v
Return Response to Frontend
```

### Processing Details

- Uploaded PDFs are stored in Supabase Storage.
- PDF processing uses an in-memory Buffer.
- Extracted text is cleaned before chunking.
- Text is divided into page-aware chunks.
- Each chunk receives an embedding generated using Gemini.
- Chunk text, page number, chunk index, document reference, and embedding are stored in MongoDB.
- Document status is updated to `ready` after successful ingestion.

### Document Statuses

| Status | Meaning |
|---|---|
| `uploaded` | Document record created |
| `processing` | Document ingestion is in progress |
| `ready` | Document successfully indexed |
| `failed` | Document ingestion encountered an error |

### Current Processing Limits

- Maximum PDF size: 10 MB.
- Maximum PDF pages: 100.
- Maximum chunks per document: 80.
- Target chunk size: 1200 characters.
- Chunk overlap: 200 characters.

Scanned/image-only PDFs are not supported because OCR is not implemented.

## 6. Retrieval and Question Answering Pipeline

The retrieval pipeline runs whenever a user submits a question in a chat.

### Pipeline

```text
User Submits Question
    |
    v
Generate Question Embedding
    |
    v
MongoDB Atlas Vector Search
    |
    v
Retrieve Top 5 Relevant Chunks
    |
    v
Prepare Question + Retrieved Context
    |
    v
Send to Gemini LLM
    |
    v
Generate Context-Based Answer
    |
    v
Store Message and Source References
    |
    v
Return Response to Frontend
```

### Retrieval Details

- The user's question is converted into an embedding using Gemini.
- MongoDB Atlas Vector Search retrieves the five most relevant chunks.
- Retrieval is scoped to the relevant document or subject context as implemented by the backend.
- Retrieved passages and the question are passed to the Gemini language model.
- The model is instructed to answer using the retrieved document context.
- Source metadata, including document name, page number, and chunk index, is stored alongside the assistant message.

**Important:** Cipher is designed to produce context-based answers. However, retrieval and LLM generation do not guarantee perfect factual accuracy or complete grounding.

Previous chat history is not included in the generation request; each question is processed independently.

## 7. Database Models

Cipher uses six primary Mongoose models.

### User
- `name`
- `email`
- `password` (hashed)
- `createdAt`
- `updatedAt`

### Subject
- `name`
- `userId` (reference to User)
- `createdAt`
- `updatedAt`

### Document
- `name`
- `subjectId` (reference to Subject)
- `storagePath`
- `status`
- `createdAt`
- `updatedAt`

### Chunk
- `documentId` (reference to Document)
- `pageNumber`
- `chunkIndex`
- `text`
- `embedding`
- `createdAt`
- `updatedAt`

### Chat
- `subjectId` (reference to Subject)
- `title`
- `createdAt`
- `updatedAt`

### Message
- `chatId` (reference to Chat)
- `role` (`user` or `assistant`)
- `content`
- `sources`
- `createdAt`
- `updatedAt`

Each source reference can contain:
- `documentId`
- `documentName`
- `pageNumber`
- `chunkIndex`

## 8. API Overview

All protected endpoints require JWT authentication.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |

### Subjects

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/subjects` | Create a subject |
| GET | `/api/subjects` | Get all user subjects |
| GET | `/api/subjects/:id` | Get a subject |
| PUT | `/api/subjects/:id` | Update a subject |
| DELETE | `/api/subjects/:id` | Delete a subject |

### Documents

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents` | Upload and process a PDF |
| GET | `/api/documents/subject/:subjectId` | Get documents belonging to a subject |
| GET | `/api/documents/:id` | Get document details |
| DELETE | `/api/documents/:id` | Delete a document |

### Chats

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chats` | Create a chat |
| GET | `/api/chats/subject/:subjectId` | Get chats belonging to a subject |
| GET | `/api/chats/:id` | Get a chat |
| PUT | `/api/chats/:id` | Rename a chat |
| DELETE | `/api/chats/:id` | Delete a chat |
| POST | `/api/chats/:chatId/messages` | Send a message and generate an AI response |

## 9. Project Structure

```text
Cipher/
├── client/
│   ├── public/
│   ├── screenshots/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```

## 10. Vector Search Configuration

MongoDB Atlas Vector Search is used to retrieve semantically relevant document chunks.

The vector index is configured with:

| Property | Value |
|---|---|
| Index name | `vector_index` |
| Collection | `chunks` |
| Vector field | `embedding` |
| Dimensions | 3072 |
| Similarity | Cosine |
| Filter field | `documentId` |

The index runs on the same MongoDB Atlas cluster as the application's primary database.

## 11. Deployment Considerations

### Frontend
The React application is deployed on Vercel.

### Backend
The Express API is deployed on Render.

The backend uses environment variables for database credentials, JWT configuration, Supabase credentials, and the Gemini API key.

### Cold Starts
The backend is hosted on Render's free tier and may experience cold starts after periods of inactivity. The first request after inactivity can take longer while the service starts.

### File Storage
PDF files are stored in Supabase Storage rather than relying on the backend's local filesystem.

## 12. Current Limitations

- Scanned/image-only PDFs are unsupported; OCR is not implemented.
- PDF uploads are limited to 10 MB and 100 pages.
- Each document can contain a maximum of 80 chunks.
- Document ingestion is synchronous.
- Previous chat history is not included in LLM generation.
- AI-generated answers may contain inaccuracies despite context-based prompting.
- No automated backend test suite is currently implemented.
- API rate limiting is not currently implemented.