import crypto from "node:crypto";

const nowIso = () => new Date().toISOString();
const newId = () => crypto.randomBytes(12).toString("hex");

// In-memory mock store used when MongoDB is offline (data resets on restart).
const seedCompanies = [
  {
    _id: "660000000000000000000101",
    name: "TechNova Solutions",
    description: "Cloud-native engineering and AI platform consultancy.",
    website: "https://technova.example.com",
    logo: "",
    location: "Bengaluru",
    userId: "660000000000000000000001",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    _id: "660000000000000000000102",
    name: "FinPeak Labs",
    description: "Modern payments and treasury software for growing businesses.",
    website: "https://finpeak.example.com",
    logo: "",
    location: "Mumbai",
    userId: "660000000000000000000001",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    _id: "660000000000000000000103",
    name: "CloudOrbit",
    description: "Developer infrastructure and observability tooling.",
    website: "https://cloudorbit.example.com",
    logo: "",
    location: "Hyderabad",
    userId: "660000000000000000000001",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
];

const seedJobs = [
  {
    _id: "660000000000000000000201",
    title: "Frontend Developer",
    description: "Build responsive React applications with Tailwind CSS and modern state management.",
    salary: "12",
    requirements: ["React", "JavaScript", "Tailwind CSS", "REST APIs"],
    location: "Bengaluru",
    experienceLevel: 2,
    jobType: "Full Time",
    position: "3",
    company: "660000000000000000000101",
    created_by: "660000000000000000000001",
    application: [],
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    _id: "660000000000000000000202",
    title: "Backend Developer",
    description: "Design scalable Node.js and Express APIs with robust authentication and data modeling.",
    salary: "15",
    requirements: ["Node.js", "Express", "REST APIs", "MongoDB"],
    location: "Hyderabad",
    experienceLevel: 3,
    jobType: "Full Time",
    position: "2",
    company: "660000000000000000000103",
    created_by: "660000000000000000000001",
    application: [],
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    _id: "660000000000000000000203",
    title: "Full Stack Developer",
    description: "Work across React frontend and Node.js backend services powering fintech workflows.",
    salary: "18",
    requirements: ["React", "Node.js", "TypeScript", "SQL"],
    location: "Mumbai",
    experienceLevel: 2,
    jobType: "Hybrid",
    position: "2",
    company: "660000000000000000000102",
    created_by: "660000000000000000000001",
    application: [],
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    _id: "660000000000000000000204",
    title: "UI/UX Designer",
    description: "Craft intuitive product experiences, design systems, and interactive prototypes.",
    salary: "10",
    requirements: ["Figma", "Prototyping", "Design Systems"],
    location: "Remote",
    experienceLevel: 1,
    jobType: "Remote",
    position: "1",
    company: "660000000000000000000101",
    created_by: "660000000000000000000001",
    application: [],
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
];

export const mockStore = {
  users: [],
  companies: seedCompanies,
  jobs: seedJobs,
  applications: [],
  newId,
  nowIso,
};

export const populateJobCompany = (job) => {
  if (!job) return null;
  const company = mockStore.companies.find((c) => c._id === String(job.company)) || null;
  return { ...job, company };
};
