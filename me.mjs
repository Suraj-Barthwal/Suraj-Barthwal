/** Everything about you that the cards say. Edit this, push, and the cards redraw themselves. */
export const github = "Suraj-Barthwal";
export const leetcode = "Suraj_Barthwal";

export const me = {
  first: "Suraj",
  last: "Barthwal",
  line: ["Systems, storage engines, AI", "and interactive graphics."],
  place: "Third-year CSE, Graphic Era, Dehradun",
};

/**
 * One entry per project card.
 * file: name of the card. repo: the repo name, or "owner/name" when it is not under your account.
 * art: a drawing in draw.mjs, or the name of your own file in art/ (art: "rocket" uses art/rocket.svg).
 */
export const projects = [
  { file: "harmonystream", repo: "music-streaming-platform", name: "HarmonyStream", about: ["Ad-free music streaming for the web,", "Windows and Mac."], tech: "React, Fastify, Electron", art: "wave", color: "#2fe6a3" },
  { file: "adocx", repo: "ADOCX", name: "ADOCX", about: ["A FAST '23 paper on RocksDB write", "stalls, rebuilt in C++."], tech: "C++17, RocksDB", art: "levels", color: "#8fb8ff" },
  { file: "workbench", repo: "Sovereign-Agentic-AI-Workbench", name: "Sovereign AI Workbench", about: ["On-premise AI that picks the right", "local model for each request."], tech: "FastAPI, Ollama, Next.js", art: "router", color: "#f5a52a" },
  { file: "tetris", repo: "Tetris_in_C", name: "Tetris in C", about: ["The first version felt bare, so this one", "has sound and a real window."], tech: "C, SDL2, SDL2_mixer", art: "blocks", color: "#00f0f0" },
  { file: "motoresq", repo: "MotoResQ", name: "MotoResQ", about: ["Finds nearby fuel and mechanics, on a", "server written from sockets up."], tech: "C++, Winsock2, Leaflet", art: "radar", color: "#ff7a59" },
  { file: "skill-path", repo: "Skill_Path", name: "Skill Path", about: ["Reads a resume, quizzes you, and shows", "the gap to the job you want."], tech: "Python, Streamlit, spaCy", art: "bars", color: "#ffc107" },
  { file: "entity-resolution", repo: "ML_Challenge", name: "Entity Resolution", about: ["Spots the same business across three", "messy data sources."], tech: "Python, pandas, datasketch", art: "match", color: "#c9a7ff" },
  { file: "flight-system", repo: "flight-organization-system-admin", name: "Flight System", about: ["A command-line admin for flights,", "written by hand in modular C."], tech: "C", art: "board", color: "#ffd9a0" },
];

export const fullName = (repo) => (repo.includes("/") ? repo : `${github}/${repo}`);

export const stack = [
  ["languages", ["C++", "C", "Java", "Python", "TypeScript", "JavaScript", "SQL"]],
  ["web", ["React", "Vite", "Node.js", "Fastify", "Spring Boot", "Flask", "Electron"]],
  ["ai", ["RAG", "local LLMs", "scikit-learn", "spaCy", "pandas", "NumPy"]],
  ["data", ["RocksDB", "PostgreSQL", "MySQL", "SQLite", "Supabase"]],
  ["tools", ["Linux", "Git", "AWS", "multithreading"]],
];
