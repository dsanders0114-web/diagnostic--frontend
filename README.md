# Diagnostic Copilot — Frontend

**A multimodal interface for AI-assisted technical knowledge retrieval and diagnostic decision support.**

Diagnostic Copilot provides a browser-based interface for submitting technical questions, images and voice notes to a separate Python diagnostic API. The project demonstrates how a user-facing application can integrate artificial intelligence into a business workflow while keeping qualified people responsible for important decisions.

[Backend repository](https://github.com/dsanders0114-web/diagnostic-backend) — required for AI functionality.

## Features

- Text-based technical inquiries and conversation display.
- PNG and JPEG image attachments.
- Microphone recording and audio submission (experimental).
- Integration with the FastAPI backend through a configurable API URL.
- Loading and connection error feedback.
- Human verification and safety notice.

## How it works

```mermaid
flowchart LR
    A[Text, image or voice] --> B[Next.js interface]
    B -->|POST /api/diagnose| C[FastAPI backend]
    C --> D[Document retrieval and AI analysis]
    D --> C
    C -->|Diagnostic reply| B
    B --> E[Qualified human verification]
```

Human verification is an intended operating practice, not an enforced approval workflow.

## Technology stack

- Next.js and React
- TypeScript
- Tailwind CSS
- Browser FileReader and MediaRecorder APIs
- FastAPI backend integration

## Getting started

### 1. Prerequisites

- Git, Node.js and npm (Node.js 22 is a suggested starting environment; the latest project revision has not been build-tested).
- A running Diagnostic Copilot backend configured with your own API key and authorized PDF knowledge base. Follow the [backend setup instructions](https://github.com/dsanders0114-web/diagnostic-backend) first.

### 2. Clone and install

```bash
git clone https://github.com/dsanders0114-web/diagnostic--frontend.git
cd diagnostic--frontend
npm ci
```

### 3. Configure the backend connection

Copy `.env.example` to `.env.local` (PowerShell: `Copy-Item .env.example .env.local`; macOS/Linux: `cp .env.example .env.local`). Set the following:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Use the base URL without a trailing slash or `/api/diagnose`. Do not put your OpenAI API key in this file. Variables beginning with `NEXT_PUBLIC_` are exposed to the browser.

### 4. Run the frontend

```bash
npm run dev
```

Open http://localhost:3000 in your browser. Ensure this origin is permitted by the backend's `ALLOWED_ORIGINS` setting.

### 5. Check the application

- Submit a text question supported by your test document and compare the answer with that document.
- Try a non-sensitive image with an accompanying text question.
- Allow microphone access and try a short recording if your browser supports it.
- Check behavior when the backend is stopped or the knowledge base is empty.
- Confirm the human verification notice is visible.

To check code and production compilation:

```bash
npm run lint
npm run build
```

## Known limitations

- This is a prototype intended for local evaluation. The latest changes have not yet been independently tested end to end.
- The interface displays messages but does not send previous conversation history to the reviewed backend.
- The backend returns source identifiers, but the reviewed interface does not display them separately.
- Audio recording format compatibility and microphone cleanup need additional testing and refinement.
- The displayed online indicator is not a verified backend health check. HTTP error handling and duplicate submission prevention need improvement.
- AI output can be incomplete, incorrect or unsupported by the retrieved documents. The application does not implement an enforced human approval gate.

## Safety and privacy

Diagnostic Copilot is not a replacement for qualified personnel or a certified safety system. Verify recommendations using authorized documentation and applicable safety procedures before taking action. Never rely on the chatbot to authorize equipment operation or hazardous work.

Your inputs are sent to the configured backend and relevant data may be processed by OpenAI. Do not submit sensitive information without authorization. The software does not include a hosted AI service or free API credits. Users are responsible for their own API and hosting expenses.

Do not deploy this prototype publicly without securing the backend, including authentication, rate limiting and appropriate privacy safeguards.

## About the developer

I'm Daryl, a field service engineering professional focused on improving business processes through practical automation and AI.

This project demonstrates one application of a broader approach: identify operational bottlenecks, use traditional automation and AI where they add value, and maintain human oversight for important decisions.

For business process analysis, custom AI workflows, integrations and human-in-the-loop automation projects:

- LinkedIn: https://www.linkedin.com/company/117154204/admin/dashboard/
- Upwork:(https://www.upwork.com/freelancers/~015bb64c29a440b671?viewMode=1)

**Better processes. Smarter automation. Humans in control.**

## License

A software license must be selected and added to this repository before reuse or redistribution is offered. Public visibility alone does not grant those permissions. Third-party components remain subject to their respective terms.
tps://nextjs.org/docs/app/building-your-application/deploying) for more details.

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

Users are responsible for their own API costs, hosting,
technical documentation, and deployment configuration.

Diagnostic Copilot is provided as a decision-support tool
and does not replace qualified professional judgment.
