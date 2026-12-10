export const profile = {
  firstName: "Kirti",
  lastName: "Vardhan",
  initials: "kv.",
  bio: "AI Engineer specializing in LLM applications and agentic AI. I build versioned GPT-4.1 workflows, multi-agent systems with validated tools and human approval, and RAG-grounded chat. I ship Python, FastAPI, and Express.js services through CI/CD on Google Cloud.",
  email: "vardhankirti816@gmail.com",
  phone: "+919801419023",
  linkedin: "https://www.linkedin.com/in/kirti-vardhan-102a08251/",
  githubUsername: "VardhanKirti",
  githubSinceYear: 2022,
  resumeUrl: "./KirtiVardhan-Resume.pdf",
};

export const experience = [
  {
    role: "AI Engineer",
    org: "Agilemania",
    date: "Aug 2026 – Present",
    summary: "Built 17 versioned GPT-4.1 assessment workflows with 33 prompt versions, improving scoring consistency across 160 roles and 21 focus areas. Delivered a career-companion SaaS serving 750+ registered users, with 19 feature modules, 60 API controllers, and 69 services on Angular 18, Laravel 10, and MySQL. Architected Skyscraper, a multi-agent real-estate system validated against targets of 95% routing, 90% filter extraction, and 85% lead scoring. Co-maintained a CI/CD pipeline with 590+ automated deployments since August 2026, gated by 400+ PHPUnit and Jest test files and PHPStan level 6.",
  },
  {
    role: "Cloud Tech GCP Intern",
    org: "Econz IT Services Pvt. Ltd.",
    date: "Jan 2026 – Aug 2026",
    summary: "Built an AI e-KYC platform with Streamlit and FastAPI, cutting verification time from six minutes to under one minute per case. A three-engine OCR chain achieved about 90% field accuracy. Added MediaPipe liveness, ID deepfake detection, and ArcFace face-reuse matching at a 0.7 cosine threshold. Built a four-tier risk model, four REST endpoints, a three-table SQLite audit trail, and an admin dashboard.",
    link: { label: "GitHub", href: "https://github.com/VardhanKirti/KYC-APP-REACT" },
  },
  {
    id: "affine-ai",
    role: "AI Intern",
    org: "Affine.ai",
    date: "Aug 2025 – Nov 2025",
    highlights: [
      "Developed a Streamlit document automation system using Azure OpenAI APIs for policy updates, highlighting, and DOCX/PDF synchronization.",
      "Integrated Azure Blob Storage and added dynamic text replacement with fuzzy matching and real-time tracking of document changes.",
      "Built a real-time violence detection dashboard in Streamlit using YOLOv8 to detect incidents in live webcam and video streams and OpenAI multimodal vision models to describe them.",
      "Implemented real-time frame inference, annotations, and report-style incident summaries while optimizing inference latency.",
    ],
  },
];

export const background = [
  {
    title: "Education",
    entries: [
      {
        role: "B.Tech in Computer Science Engineering",
        org: "Dayananda Sagar University",
        date: "2022 – 2026",
        summary: "GPA 8.69",
      },
    ],
  },
  {
    title: "Certifications",
    entries: [
      {
        role: "Associate Cloud Engineer",
        org: "Google Cloud",
        date: "Jun 2026",
        link: { label: "Credential", href: "https://google.accredible.com/e3d1196a20434cf7b92b5ad126aa33b6" },
      },
      {
        role: "Generative AI Professional",
        org: "Oracle",
        date: "Aug 2025",
        link: { label: "Credential", href: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=D4E835915F11AD4A047E65DEFA6D2599CDC5DA6BB47168BDB895736A8A6D5808" },
      },
    ],
  },
  {
    title: "Publications",
    entries: [
      {
        role: "Vehicle Hit and Run Crime Detection System and Method Thereof",
        org: "Indian Patent Publication No. 202541044742 A",
        date: "30 May 2025",
      },
    ],
  },
];

export const projects = [
  {
    name: "Code Atlas",
    kind: "Independent developer tool",
    description: "Built and shipped a browser-based codebase intelligence tool that turns uploaded project archives into an explorable architecture map, helping engineers understand how files and software components work together. The live dashboard surfaces 42 catalog items, 5 leads, 6 published posts, 3 reels, and 8 FAQ entries in a unified operations view, with a sample commerce flow used to validate the product experience. Implemented a responsive dashboard with guided navigation, analytics views, business-profile data, catalog status, and real-time operational context for a production domain.",
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "Cloudflare", "ZIP Parsing", "Data Visualization", "Responsive UI"],
    image: "./assets/code-atlas-dashboard.png",
    imageAlt: "Code Atlas main dashboard showing the software architecture explorer",
    live: "https://code-atlas.in",
  },
  {
    name: "Real Estate Agent Automation",
    kind: "Independent multi-agent AI system",
    description: "Built an 11-agent system that routes work to 10 specialists, from capturing leads to booking site visits. Grounded buyer chat in property listings with agentic chunking and ChromaDB, evaluated over 11 two-week sprints against a 98% grounded-answer target. Implemented 13+ schema-validated tools behind authenticated Express.js APIs and a three-level autonomy policy with a human review queue. Added idempotent deduplication across WhatsApp, Meta Ads, and web, with per-run audit trails.",
    tags: ["Multi-Agent Systems", "RAG", "ChromaDB", "Express.js", "Tool Calling", "Human-in-the-Loop"],
    image: "./assets/skyescraper-dashboard.png",
    imageAlt: "Skyescraper Properties business automation dashboard showing activity metrics, business profile, and property catalog",
    live: "https://real-estate-ai-agent-automation.netlify.app/",
  },
];

export const skillGroups = [
  {
    group: "LLM & Agentic AI",
    items: ["Python", "OpenAI API (GPT-4.1)", "LangChain", "LangGraph", "Multi-Agent Systems", "Tool Calling", "Structured Outputs", "MCP", "Prompt Engineering", "Human-in-the-Loop"],
  },
  {
    group: "RAG & Retrieval",
    items: ["Retrieval-Augmented Generation (RAG)", "Agentic Chunking", "Embeddings", "Vector Search", "ChromaDB", "Hugging Face"],
  },
  {
    group: "LLM Evaluation & Safety",
    items: ["LLM Evaluation", "LLM Guardrails", "Jailbreak Detection", "PII Redaction", "Prompt Interception (MITM)"],
  },
  {
    group: "Backend & Cloud",
    items: ["FastAPI", "Express.js", "Node.js", "REST APIs", "React", "TypeScript", "Vite", "Tailwind CSS", "PostgreSQL", "MySQL", "MongoDB", "SQLite", "Docker", "Cloudflare", "GCP", "Azure", "CI/CD"],
  },
  {
    group: "ML & Computer Vision",
    items: ["PyTorch", "TensorFlow", "OpenCV", "YOLOv8", "OCR", "Natural Language Processing (NLP)"],
  },
  {
    group: "Additional",
    items: ["Java", "SQL", "Laravel", "Angular", "Streamlit", "Kafka", "n8n", "Jest", "PHPUnit", "GitHub", "Claude Code"],
  },
];
