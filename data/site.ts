// All site content lives here. Edit this file to update the portfolio.

export const SITE = {
  name: "Yash Mahajan",
  url: "https://www.yashmahajan.com",
  title: "Yash Mahajan · AI Forward Deployed Engineer & Business Analyst",
  description:
    "Business first, AI that ships. I talk to the people doing the work, map how it really runs, then build the agent or automation that fixes it.",
  roles: ["AI Forward Deployed Engineer", "Business Analyst", "AI Innovation & Automation"],
  email: "yashmahajan.jobs@gmail.com",
  linkedin: "https://www.linkedin.com/in/yashhmahajan/",
  github: "https://github.com/mahajanyash42",
  youtube: "https://www.youtube.com/@yashmahajan9730",
  tableau: "https://public.tableau.com/app/profile/yash.mahajan7588",
  resume: "/Yash_Mahajan_AI_Resume.pdf",
  location: "College Park, Maryland",
  startDate: "January 2027",
};

export type Category = "ai" | "auto" | "analytics";
export const CATEGORY: Record<Category, string> = {
  ai: "AI systems",
  auto: "Automation",
  analytics: "Business & analytics",
};

export type Project = {
  slug: string;
  c: Category;
  name: string;
  metric: string;
  metricLabel: string;
  summary: string;
  tags: string[];
  link?: { href: string; label: string };
  where: string;
  goal: string;
  built: string[];
  results: string[];
  /** Architecture stages, left to right. Each stage holds one or more parallel nodes as "Label|detail". */
  arch: string[][];
  keywords: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "grant-opportunity-digest",
    c: "auto",
    name: "Grant Opportunity Digest",
    metric: "14",
    metricLabel: "fields scored per grant, twice a week",
    summary:
      "A pipeline across six tools that searches, scrapes and scores AI grants, stores them in Google Sheets and pushes the best picks to Slack.",
    tags: ["Zapier", "OpenAI", "Google Sheets", "Slack"],
    where: "Built at Compass Pro Bono · Summer 2026",
    goal: "Surface relevant AI grants for a nonprofit without anyone searching by hand, and turn each one into a ready-to-act lead.",
    built: [
      "Ten targeted search strategies, run automatically twice a week",
      "Each result is scraped and scored by an LLM against a 14-field framework: relevance, deadline, funding fit and recommended action",
      "Results land in Google Sheets, deduplicated, with status tracking",
      "The best picks are shared to Slack and Gmail",
    ],
    results: [
      "Search → analyze → store → share runs on its own, twice a week",
      "Six tools connected in one workflow",
      "Every grant arrives with a suggested pitch and next step",
    ],
    arch: [["Zapier|twice-weekly schedule"], ["SerpAPI|10 search strategies"], ["Firecrawl|page scrape"], ["OpenAI|14-field scoring"], ["Google Sheets|dedupe · status"], ["Slack|digest", "Gmail|digest"]],
    keywords: "automation zapier pipeline grants scraping sheets slack workflow business nonprofit",
  },
  {
    slug: "compass-faq-bot",
    c: "ai",
    name: "Compass FAQ Bot",
    metric: "10+",
    metricLabel: "staff users, source-grounded answers",
    summary: "A RAG bot over 10+ internal nonprofit documents so staff get answers with sources instead of digging through files.",
    tags: ["RAG", "LLM", "Internal tools"],
    where: "Built at Compass Pro Bono · Summer 2026",
    goal: "Let staff get answers from internal documents in seconds, with sources, instead of digging through files.",
    built: [
      "Collected 10+ internal documents into a searchable knowledge base",
      "A retrieval step finds the passages relevant to each question",
      "The LLM answers only from those passages and cites them",
    ],
    results: ["Used by 10+ staff", "Every answer is source-grounded"],
    arch: [["Internal docs|10+ documents"], ["Chunk + embed|knowledge base"], ["Retriever|top passages"], ["LLM|answer from sources"], ["Staff|answer + citations"]],
    keywords: "rag faq bot internal documents nonprofit users production adoption",
  },
  {
    slug: "ems-command",
    c: "ai",
    name: "EMS Command (Microsoft practicum)",
    metric: "Azure",
    metricLabel: "end to end, presented at Microsoft",
    summary:
      "EMS coordination prototype: voice intake with Azure AI Speech, extraction with Azure OpenAI, human review before AI output counts, and deterministic hospital scoring.",
    tags: ["Azure OpenAI", "Azure Speech", "Docker", "Azure SQL"],
    where: "UMD × Microsoft Industry Practicum · 2026",
    goal: "Help EMS crews turn a spoken patient report into structured data and a well-reasoned hospital choice, with humans always in control.",
    built: [
      "Voice intake with mic recording or file upload",
      "Azure AI Speech transcribes, Azure OpenAI extracts structured patient data",
      "A human reviews before any AI output counts, and unknown values stay unknown",
      "Deterministic hospital eligibility and destination scoring with a written rationale",
      "Case history that flags affected reports when patient info changes",
      "Built the system on Azure and the frontend with one teammate, inside a five-member team; wrote the Dockerfiles and shipped images to Azure Container Registry",
    ],
    results: [
      "Presented to the Microsoft team at their Arlington, VA office",
      "End-to-end working prototype on Azure, built on synthetic data",
      "Human approval built into every critical step",
    ],
    arch: [["Voice report|mic or upload"], ["Azure AI Speech|transcription"], ["Azure OpenAI|structured extraction"], ["Human review|approve or correct"], ["Scoring engine|eligibility + destination"], ["Destination approval|human, with rationale", "Azure SQL|case history"]],
    keywords: "microsoft azure ems speech openai docker container healthcare human review production practicum client stakeholder forward deployed",
  },
  {
    slug: "agentic-rag-finance",
    c: "ai",
    name: "Agentic RAG for Financial Intelligence",
    metric: "19/19",
    metricLabel: "routing tests passed, 5/5 numeric errors caught",
    summary:
      "A LangGraph agent over Tesla, Ford and Rivian 10-K filings that routes each question to the right tool, then checks the numbers before answering.",
    tags: ["Python", "LangGraph", "OpenAI", "ChromaDB", "SQL Server", "Evals"],
    link: { href: "https://github.com/mahajanyash42/agentic-rag-finance", label: "View code" },
    where: "TA research project · University of Maryland",
    goal: "Plain RAG can silently get exact financial figures wrong by pulling narrative text instead of the real number. The goal: route every question to the source that can actually answer it.",
    built: [
      "A router that classifies narrative, numeric, current and cross-document questions",
      "ChromaDB for 10-K narrative sections, SQL Server for exact figures, the SEC EDGAR API for recency",
      "Synthesis that answers with source context",
      "A validator that checks every generated figure against structured ground truth",
      "An evaluation harness for routing and validation",
    ],
    results: ["19/19 evaluation questions routed correctly", "5/5 validator stress tests caught", "Cross-document answers combine management narrative with financial evidence"],
    arch: [["Question|user"], ["Router|narrative · numeric · current"], ["ChromaDB|10-K narrative", "SQL Server|exact figures", "SEC EDGAR|recency"], ["Synthesis|with sources"], ["Validator|checks every figure"]],
    keywords: "rag agent langgraph finance sec 10-k filing sql chromadb vector validator eval routing numeric python",
  },
  {
    slug: "job-application-tracker",
    c: "auto",
    name: "Job Application Tracker",
    metric: "Gmail",
    metricLabel: "to a live dashboard, hands-free",
    summary:
      "An agent reads job emails through the read-only Gmail API, classifies them, updates the same application instead of duplicating it, and shows it all in Streamlit.",
    tags: ["Python", "Google ADK", "Gmail API", "SQLite", "Streamlit"],
    where: "Personal project",
    goal: "Track every job application automatically from email, without a spreadsheet to update by hand.",
    built: [
      "Reads job emails through the read-only Gmail API, picking up only new mail",
      "A Google ADK agent with GPT-4o-mini classifies each email",
      "Later emails update the same application instead of creating duplicates, with full history",
      "A Streamlit dashboard, refreshed on a schedule in the background",
    ],
    results: ["Hands-free updates on a schedule", "No duplicate rows; an update count and history per application", "Windows and Mac guides, report and demo delivered"],
    arch: [["Gmail|read-only API"], ["ADK agent|GPT-4o-mini classify"], ["SQLite|merge · history"], ["Streamlit|dashboard"]],
    keywords: "automation agent gmail classification dashboard streamlit sqlite scheduler python",
  },
  {
    slug: "supplygraph",
    c: "ai",
    name: "SupplyGraph",
    metric: "90%",
    metricLabel: "hybrid accuracy vs 65% graph-only, 40% vector-only",
    summary:
      "Graph-RAG for supply-chain risk: a Neo4j knowledge graph plus semantic search to trace how supplier disruptions ripple into finished products. Live.",
    tags: ["Python", "Graph-RAG", "Neo4j", "LangGraph", "Vercel"],
    link: { href: "https://supplygraph.yashmahajan.com/", label: "Open live" },
    where: "Course project with Dr. Motwani · deployed",
    goal: "Vector search finds incident details but can't walk chains like Event → Facility → Supplier → Component → Product. The goal: answer those multi-hop questions reliably.",
    built: [
      "A router that picks graph traversal, semantic retrieval, or both",
      "Text-to-Cypher over Neo4j with schema validation and a self-correcting retry on empty results",
      "A Neo4j vector index for incident-report details",
      "Hybrid synthesis of structural impact plus narrative context",
      "Deployed with the backend on Render and the frontend on Vercel",
    ],
    results: [
      "Hybrid agent: 90% overall accuracy",
      "Baselines: graph-only 65%, vector-only 40%",
      "Found and fixed a reproducible third-party Cypher validator failure",
      "Live at supplygraph.yashmahajan.com",
    ],
    arch: [["Question|user"], ["Router|graph · vector · hybrid"], ["Neo4j|Text-to-Cypher", "Vector index|incident reports"], ["Hybrid synthesis|impact + context"], ["Web app|Render + Vercel"]],
    keywords: "graph rag neo4j knowledge supply chain risk multi-hop deployed production live vercel render python cypher",
  },
  {
    slug: "ai-shopping-agent",
    c: "ai",
    name: "AI Shopping Agent",
    metric: "4",
    metricLabel: "tools: products, reviews, cart, orders",
    summary:
      "A Rufus-style shopping assistant that uses LLM tool calling to search products, read reviews, recommend options and take shopping actions.",
    tags: ["Python", "LangChain", "OpenAI", "SQLite", "Streamlit"],
    link: { href: "https://github.com/mahajanyash42/ai-shopping-agent", label: "View code" },
    where: "Personal project",
    goal: "Shopping questions need real product data, constraints and actions, not just generated text.",
    built: [
      "Connected an LLM to product, review, cart and order tools",
      "An explicit Think → Act → Observe loop",
      "Persistent SQLite storage behind a Streamlit chat interface",
    ],
    results: ["Handles multi-constraint product discovery", "Conversational AI wired to structured, transactional data"],
    arch: [["Request|natural language"], ["Agent|LangChain + OpenAI"], ["Products", "Reviews", "Cart", "Orders"], ["Recommendation|+ next action"], ["Streamlit|chat UI"]],
    keywords: "agent tool calling langchain shopping ecommerce streamlit sqlite python",
  },
  {
    slug: "foodbridge-ai",
    c: "auto",
    name: "FoodBridge AI",
    metric: "HITL",
    metricLabel: "human in the loop by design",
    summary: "Matches surplus food to shelters with n8n and an LLM, with a person approving each match in Slack. Built for the UMD Agentic AI Competition.",
    tags: ["n8n", "Slack", "Google Sheets", "Gmail"],
    link: { href: "https://github.com/mahajanyash42/FoodBridgeAI", label: "View code" },
    where: "UMD Agentic AI Competition",
    goal: "Food donation coordination is fragmented and time-sensitive. Get surplus food to shelters quickly, while a person stays in charge of every match.",
    built: [
      "Donation intake feeds an n8n workflow",
      "Structured data is stored and an LLM evaluates shelter fit",
      "Each proposed match goes to a person in Slack for approval",
      "Gmail coordinates outbound communication",
    ],
    results: ["Human-in-the-loop agent design", "Several business tools connected in one workflow", "Practical social-impact automation"],
    arch: [["Donation|intake"], ["n8n + LLM|match to shelters"], ["Slack|human approves"], ["Google Sheets|log", "Gmail|notify"]],
    keywords: "automation n8n food rescue social impact workflow competition human in the loop",
  },
  {
    slug: "client-analytics-portal",
    c: "analytics",
    name: "Client Analytics Portal",
    metric: "500+",
    metricLabel: "call records analyzed for client analytics",
    summary:
      "A Next.js portal over Cloud SQL / PostgreSQL for a healthcare voice AI company: after-hours volume, call duration, patient type and appointment outcomes.",
    tags: ["SQL", "PostgreSQL", "GCP", "Next.js"],
    where: "Wave Automate · Summer 2026",
    goal: "Give dental practices using a voice AI receptionist clear numbers on their calls and chats.",
    built: [
      "Analyzed 500+ synthetic healthcare call records and large schemas with SQL on GCP",
      "Portal metrics: after-hours volume, average call duration, patient type and appointment outcomes",
      "TypeScript features for call reporting and customer segmentation",
      "Caught a GPT-4.1 extraction prompt over-flagging callbacks by checking transcripts against outputs, then fixed and retested it",
    ],
    results: ["Client-facing analytics on call data", "A more reliable extraction prompt after the fix", "Privacy-aware data handling throughout"],
    arch: [["Calls & chats|voice AI"], ["GPT-4.1|extract to JSON"], ["Cloud SQL|PostgreSQL"], ["Next.js portal|client metrics"]],
    keywords: "sql postgres gcp dashboard analytics kpi production client healthcare portal metrics",
  },
  {
    slug: "north-peak-coffee",
    c: "analytics",
    name: "North Peak Coffee",
    metric: "3",
    metricLabel: "interactive Tableau dashboards, 10 years of data",
    summary:
      "A Tableau story for a coffee chain: growth KPIs, competition and store priorities. Questioned a growth number that didn't add up and fixed the filter behind it.",
    tags: ["Tableau", "KPIs", "Storytelling", "Business analysis"],
    link: { href: "https://public.tableau.com/app/profile/yash.mahajan7588/viz/North_Peak_Coffee_hyper/NorthPeakCoffeeFromgrowthtostorepriorities?publish=yes", label: "Open in Tableau" },
    where: "BUDT 705 · University of Maryland",
    goal: "Show a coffee chain where it is growing, where competition hurts, and which stores to prioritize.",
    built: [
      "Combined 2015–2025 monthly store data with store features, competitor locations, ZIP demographics and economic indicators",
      "Three interactive dashboards: growth KPIs, competition and revenue change, and store priorities",
      "Questioned an Urban +40.6% growth figure that clashed with declining stores, and fixed the filter behind it",
    ],
    results: ["A complete Tableau story, published on Tableau Public", "Interactive filters and highlight actions"],
    arch: [["Store data|2015–2025 monthly"], ["Context data|competitors · ZIPs · economy"], ["Tableau|model + calcs"], ["3 dashboards|growth · competition · priorities"], ["Story|published"]],
    keywords: "tableau dashboard kpi revenue growth business analyst analytics storytelling data visualization store",
  },
  {
    slug: "incident-intel",
    c: "ai",
    name: "Incident Intel",
    metric: "SRE",
    metricLabel: "root-cause analysis agent",
    summary: "A LangGraph agent for incident root-cause analysis, with MongoDB Atlas Vector Search, an OCR pipeline and a calibrated confidence threshold.",
    tags: ["Python", "LangGraph", "MongoDB Atlas", "OCR"],
    link: { href: "https://github.com/mahajanyash42/incident-intel-platform", label: "View code" },
    where: "TA research project · University of Maryland",
    goal: "Help engineers find the root cause of an incident fast, and only answer when confident.",
    built: [
      "An OCR pipeline to read incident documents and screenshots",
      "MongoDB Atlas Vector Search over past incidents",
      "A LangGraph agent that reasons to a root cause",
      "An empirically calibrated confidence threshold that gates answers",
    ],
    results: ["Root-cause suggestions grounded in past incidents", "Answers gated by a calibrated confidence threshold"],
    arch: [["Incident|docs + screenshots"], ["OCR|extract text"], ["Atlas Vector Search|similar incidents"], ["LangGraph agent|root cause"], ["Confidence gate|calibrated threshold"]],
    keywords: "incident sre root cause mongodb atlas vector ocr confidence agent langgraph python",
  },
  {
    slug: "aga-datathon",
    c: "analytics",
    name: "AGA Datathon 2026",
    metric: "Top 3",
    metricLabel: "team finish",
    summary: "Government spending visuals where Tableau parameters trigger n8n workflows that write LLM-generated narrative dashboards.",
    tags: ["Tableau", "n8n", "GPT-4o-mini"],
    where: "AGA Datathon 2026 · team project",
    goal: "Turn government spending data into readable stories for any state and year.",
    built: ["Tableau parameters for state and year trigger an n8n workflow", "GPT-4o-mini writes a narrative analysis", "The workflow generates an HTML dashboard with the story"],
    results: ["Team placed top 3"],
    arch: [["Tableau|state + year"], ["n8n|workflow"], ["GPT-4o-mini|narrative"], ["HTML dashboard|story"]],
    keywords: "datathon competition tableau n8n government spending visualization dashboard award",
  },
  {
    slug: "star-digital-ab-test",
    c: "analytics",
    name: "Star Digital A/B Test",
    metric: "p<0.001",
    metricLabel: "ad effect depends on impression volume",
    summary: "Did online display ads drive purchases? Tested in R: the plain test was borderline, but interaction models showed the effect grows with impressions.",
    tags: ["R", "A/B testing", "Causal inference", "GLM"],
    where: "BUDT 756 · A/B testing & causal inference",
    goal: "Find out whether online display ads actually drove purchases for Star Digital.",
    built: ["Ran the experiment analysis in R: chi-squared, Fisher exact and a logistic regression", "Added interaction terms for ad impressions and for site groups"],
    results: ["Simple test was borderline (p=0.061)", "The ad effect grows with impressions (interaction p<0.001)", "Site groups mattered: p≈0.0001 for sites 1–5, p≈0.013 for site 6"],
    arch: [["starDigital.csv|experiment data"], ["R|chi-squared · Fisher"], ["Logistic GLM|purchase ~ test"], ["Interactions|impressions · sites"], ["Finding|effect depends on volume"]],
    keywords: "ab test a/b experiment r statistics causal inference regression marketing analytics hypothesis",
  },
];

export type Span = {
  id: string;
  name: string;
  org: string;
  short: string;
  start: [number, number];
  end: [number, number];
  running?: boolean;
  kind: "job" | "acad";
  when: string;
  dur: string;
  ctx: string;
  outs: string[]; // may contain <b> for emphasis
  tools: string[];
  keywords: string;
};

export const SPANS: Span[] = [
  {
    id: "ta", name: "Teaching Assistant", org: "University of Maryland", short: "TA · UMD", start: [2026, 1], end: [2026, 12], running: true, kind: "job",
    when: "Jan 2026 – Present", dur: "12 mo so far", ctx: "Graduate TA for AI courses under multiple professors.",
    outs: ["Ran <b>6–8 workshops</b> and guest lectures", "Supported <b>54 students</b>, training them to build AI agents", "Research builds for professors: LangGraph agents, RAG and Graph-RAG", "Course materials and documentation on LangChain, tool calling, structured outputs and agent orchestration"],
    tools: ["Python", "LangGraph", "LangChain", "RAG"], keywords: "ta teaching workshop students langgraph rag research teach present speaking training adoption",
  },
  {
    id: "ems", name: "Software & AI Engineer", org: "UMD × Microsoft practicum", short: "Microsoft practicum", start: [2026, 1], end: [2026, 12], kind: "job",
    when: "Jan – Dec 2026", dur: "12 mo", ctx: "Graduate industry practicum in a five-member consulting team, with weekly calls with the Microsoft sponsor.",
    outs: ["Turned stakeholder needs into workflows, architecture, data models and a roadmap", "Built the EMS Command system on Azure and the frontend, with one teammate", "Voice intake → Azure AI Speech → Azure OpenAI extraction, with human review before anything counts", "Wrote the Dockerfiles; images shipped to Azure Container Registry", "<b>Presented at Microsoft's Arlington, VA office</b>"],
    tools: ["Azure OpenAI", "Azure Speech", "Docker", "Azure SQL"], keywords: "microsoft azure practicum ems docker client stakeholder forward deployed sponsor",
  },
  {
    id: "wave", name: "Software & Data Engineering Intern", org: "Wave Automate", short: "Wave", start: [2026, 6], end: [2026, 8], kind: "job",
    when: "Jun – Aug 2026", dur: "3 mo", ctx: "Voice AI receptionist platform for dental practices.",
    outs: ["Analyzed <b>500+</b> synthetic healthcare call records with SQL on GCP for client-facing analytics", "Client analytics portal: after-hours volume, call duration, patient type, appointment outcomes", "TypeScript features in Next.js + Postgres: white-label branding, partner dashboard, customer segmentation", "Caught a GPT-4.1 extraction prompt over-flagging callbacks, then <b>fixed and retested it</b>"],
    tools: ["SQL", "PostgreSQL", "Next.js", "GCP", "OpenAI"], keywords: "wave intern sql gcp nextjs postgres prompt gpt production analytics healthcare data",
  },
  {
    id: "compass", name: "AI Innovation Leader", org: "Compass Pro Bono", short: "Compass", start: [2026, 6], end: [2026, 8], kind: "job",
    when: "Jun – Aug 2026", dur: "3 mo", ctx: "Forward-deployed: led a nonprofit's move to AI-native work.",
    outs: ["Interviewed staff in person to <b>map workflows</b> before building anything", "Grant pipeline across six tools: <b>10 search strategies</b>, a <b>14-field</b> scoring framework, twice a week", "RAG FAQ bot used by <b>10+ staff</b>", "A grant-pitch assistant and a Bliro → Google Tasks automation", "Ran workshops teaching the team to use AI"],
    tools: ["Zapier", "OpenAI", "Google Sheets", "Slack", "RAG"], keywords: "compass business analyst requirements stakeholder workflow interviews automation workshop nonprofit forward deployed adoption innovation ai-native lead client training",
  },
  {
    id: "edu", name: "M.S. Information Systems & AI", org: "University of Maryland, Smith", short: "M.S. · UMD Smith", start: [2025, 8], end: [2026, 12], kind: "acad",
    when: "Fall 2025 – Dec 2026", dur: "graduating Dec 2026", ctx: "STEM-designated master's at the Robert H. Smith School of Business.",
    outs: ["<b>$10,000</b> scholarship", "Finalist, UMD Smith Agentic AI Case Competition", "<b>Top 3</b>, AGA Datathon 2026", "Coursework in A/B testing & causal inference, analytics, databases and AI"],
    tools: ["Python", "R", "Tableau", "SQL"], keywords: "education masters umd degree information systems business analytics competition scholarship",
  },
  {
    id: "jio", name: "Cloud Engineer (DevOps)", org: "Jio Platforms", short: "Jio Platforms", start: [2023, 12], end: [2024, 8], kind: "job",
    when: "Dec 2023 – Aug 2024", dur: "9 mo", ctx: "Enterprise Linux and cloud infrastructure. Official title: Assistant Manager.",
    outs: ["Patching and operations across <b>50+ servers</b>, plus VM migration, resizing and automation", "Worked with engineering teams and Red Hat support toward a <b>99.9% uptime</b> target", "Resolved OS, VM and production issues through incident workflows", "Picked Jio out of <b>3 offers</b> (Jio, TCS and LTI) after graduating"],
    tools: ["Linux", "Cloud ops"], keywords: "jio cloud devops linux servers uptime production red hat",
  },
];

export const SKILLS = [
  { id: "s-fde", t: "Forward deployed", d: "Stakeholder interviews, workflow mapping, requirements, hands-on builds, workshops and team training for AI adoption.", keywords: "skill forward deployed fde stakeholder interviews workflow requirements training adoption workshop business analyst client" },
  { id: "s-analytics", t: "Business analysis & analytics", d: "Requirements, process mapping, SQL, Tableau, Power BI, KPI dashboards, A/B testing.", keywords: "skill analyst analytics business sql tableau power bi r ab testing kpi dashboard requirements stakeholder" },
  { id: "s-ai", t: "Agents & LLMs", d: "LangGraph, LangChain, RAG, Graph-RAG, tool calling, structured outputs, evals, Azure OpenAI, Google ADK.", keywords: "skill stack langgraph langchain rag llm agent openai evals tool calling" },
  { id: "s-data", t: "Data", d: "SQL Server, PostgreSQL, Neo4j, ChromaDB, MongoDB Atlas, BigQuery, Pandas, NumPy.", keywords: "skill sql data postgres neo4j chromadb mongodb bigquery pandas database" },
  { id: "s-cloud", t: "Cloud & automation", d: "Azure, Google Cloud, Docker, Linux, Vercel, Render, n8n, Zapier, Copilot Studio, Next.js, FastAPI.", keywords: "skill cloud azure gcp docker linux deploy n8n zapier copilot automation shipping production" },
];

export type Life = { id: string; t: string; d: string; keywords: string; icon: string; photo?: string };
export const LIFE: Life[] = [
  { id: "football", t: "Football, always", d: "Plays it and lives for it. Real Madrid and Cristiano Ronaldo fan for life.", keywords: "football soccer real madrid ronaldo sport play fun", icon: '<circle cx="50" cy="50" r="40"/><path d="M50 32l14 10-5 17H41l-5-17z"/><path d="M50 10v22M64 42l22-8M59 59l13 18M41 59L28 77M36 42l-22-8"/>' },
  { id: "cricket", t: "Cricket", d: "Plays it too, and backs Team India every match.", keywords: "cricket india sport play fun", icon: '<path d="M30 80l34-50 8 5-34 50z"/><path d="M64 30l8-12 6 4-8 12"/><circle cx="76" cy="74" r="7"/>' },
  { id: "keys", t: "Keys & YouTube", d: "Plays keyboard and posts covers on his YouTube channel.", keywords: "music keyboard piano instrument youtube channel fun creative", icon: '<rect x="12" y="30" width="76" height="42" rx="4"/><path d="M24 30v42M36 30v42M48 30v42M60 30v42M72 30v42"/><path d="M30 30v22M42 30v22M66 30v22"/>' },
  { id: "gym", t: "In the gym", d: "Works out a lot. Same habit as the code: show up, track it, improve.", keywords: "gym workout fitness strength training lift fun discipline", icon: '<path d="M18 50h64"/><rect x="22" y="36" width="10" height="28" rx="2"/><rect x="68" y="36" width="10" height="28" rx="2"/><path d="M14 42v16M86 42v16"/>' },
  { id: "stage", t: "On stage", d: "Likes the mic: workshops, guest lectures and talks for students and teams.", keywords: "speaking talk conference stage event public speaking fun", icon: '<rect x="40" y="14" width="20" height="34" rx="10"/><path d="M30 42a20 20 0 0040 0M50 62v18M38 80h24"/>' },
  { id: "college", t: "Mr. VIT & 23 trophies", d: "Athletics Head and Sports Council Advisor in college: around 23 trophies in two years, five Best Male awards, and the Mr. VIT title.", keywords: "college vit mr trophies award athletics sports council best male achievements leadership win", icon: '<path d="M32 18h36v18a18 18 0 01-36 0z"/><path d="M32 24H20a12 12 0 0012 14M68 24h12a12 12 0 01-12 14M50 54v14M36 82h28M40 68h20v14H40z"/>' },
  { id: "fashion", t: "Fashion show lead", d: "Led the college fashion show team: casting, rehearsals and running the show on the night.", keywords: "fashion show coordinator lead team event stage organize", icon: '<path d="M40 16a10 10 0 0020 0l18 10-8 16-8-4v46H38V38l-8 4-8-16z"/>' },
  { id: "lion", t: "Yes, that's me as a lion", d: "Every portfolio needs one photo nobody expects.", keywords: "lion costume fun funny photo event", icon: '<circle cx="50" cy="52" r="30"/><circle cx="50" cy="54" r="18"/><circle cx="43" cy="50" r="2"/><circle cx="57" cy="50" r="2"/><path d="M46 60h8l-4 4z"/><path d="M26 30l-6-8M74 30l6-8M20 52h-8M80 52h8"/>' },
];
