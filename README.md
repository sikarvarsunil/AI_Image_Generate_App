AI Image Generator (Text-to-Image)

Generate images from text prompts using OpenAI's image model with a React + Vite frontend and an Express backend.

Prerequisites
- Node.js 18+
- An OpenAI API key

Setup
1. Create `.env` in project root:
```
OPENAI_API_KEY=YOUR_KEY_HERE
PORT=8080
VITE_API_BASE=/api
```

2. Install dependencies:
```
npm install
```

Development
Run API and Vite dev server together (proxy on /api):
```
npm run dev:all
```
- Web: http://localhost:5173
- API: http://localhost:8080

Production
Build the frontend and run the server to serve both API and static files:
```
npm run build
npm run server
```
- App served from Express at `http://localhost:8080`

API
- POST `/api/generate` { prompt: string }
  - Response: `{ image_data_url: string }`

Notes
- Adjust `size` in `server/index.js` if needed
- To use another provider, replace the generation logic in `server/index.js`


AWS Deployment (App Runner via ECR)
1) Create ECR repo named `ai-image-generator` in your region (or update the workflow env).
2) Configure GitHub OIDC role in AWS and store its ARN in repo secret `AWS_ROLE_TO_ASSUME`.
3) Push to `master`; GitHub Actions builds and pushes the image to ECR.
4) In AWS App Runner:
   - Create service from ECR image, choose the image from the ECR repo.
   - Set port 8080.
   - Add environment variables: `OPENAI_API_KEY`, `VITE_API_BASE=/api`.
   - Auto-deploy on ECR image updates (optional).

Alternatively, deploy to ECS Fargate with an ALB; container listens on 8080.
