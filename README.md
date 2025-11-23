# TinyLink Frontend

Next.js frontend for the TinyLink URL shortener. Communicates with the backend API.

## Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:3000

## Configuration

Environment variables (create `.env.local` based on `.env.example`):

- `NEXT_PUBLIC_API_BASE_URL` - Backend API URL (default: http://localhost:5000)

## Pages

- `/` - Dashboard (create, list, delete links)
- `/code/:code` - Stats for a single link

## Deployment to Render

1. Push code to GitHub
2. Create a new Web Service on Render
3. Connect your GitHub repository
4. Set build command: `npm install && npm run build`
5. Set start command: `npm start`
6. Add environment variable: `NEXT_PUBLIC_API_BASE_URL` (your backend URL)
7. Deploy!
