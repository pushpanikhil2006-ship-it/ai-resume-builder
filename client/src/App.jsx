import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "./context/useAuth";
import { useState, useEffect } from "react";
import http from "./api/http";
import { defaultResume } from "./utils/defaultResume";
import { useToast } from "./context/useToast";
import { ResumeForm } from "./components/ResumeForm";
import { ResumePreview } from "./components/ResumePreview";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Brain, Download, FileText, Globe, Mail, MessageCircle, Pencil, Plus, Sparkles, Target, Trash2, TrendingUp } from "lucide-react";

const Protected = ({ children }) => (localStorage.getItem("token") ? children : <Navigate to="/login" replace />);
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateAuthForm = (form, type) => {
  if (type === "signup" && (!form.name || form.name.trim().length < 2)) return "Name must be at least 2 characters.";
  if (!emailRegex.test(form.email || "")) return "Please enter a valid email address.";
  if (!form.password || form.password.length < 8) return "Password must be at least 8 characters.";
  if (type === "signup" && form.password !== form.confirmPassword) return "Passwords do not match.";
  return null;
};

const validateResume = (resume) => {
  if (!resume.title?.trim()) return "Resume title is required.";
  if (!resume.personal?.fullName?.trim()) return "Full name is required.";
  if (!emailRegex.test((resume.personal?.email || "").trim())) return "Personal email must be valid.";
  if (!resume.personal?.summary?.trim() || resume.personal.summary.length < 30) return "Summary must be at least 30 characters.";
  return null;
};

const requiredForAI = (resume) => {
  const missing = [];
  if (!resume?.personal?.fullName?.trim()) missing.push("Name");
  if (!resume?.personal?.email?.trim()) missing.push("Email");
  if (!resume?.personal?.summary?.trim()) missing.push("Summary");
  if (!(resume?.education || []).some((e) => e.title?.trim())) missing.push("Education");
  if (!(resume?.experience || []).some((e) => e.title?.trim())) missing.push("Experience");
  if (!(resume?.skills || []).length) missing.push("Skills");
  if (!(resume?.projects || []).some((p) => p.title?.trim())) missing.push("Projects");
  return missing;
};

const toResumeText = (resume) => {
  const p = resume.personal || {};
  const joinItems = (label, items = []) =>
    `${label}:\n${items
      .map((it) => `- ${it.title || ""} ${it.subtitle ? `| ${it.subtitle}` : ""} ${it.year ? `(${it.year})` : ""}\n  ${it.description || ""}\n  ${(it.bullets || []).map((b) => `• ${b}`).join("\n  ")}`)
      .join("\n")}`;

  return [
    `Name: ${p.fullName || ""}`,
    `Email: ${p.email || ""}`,
    `Phone: ${p.phone || ""}`,
    `LinkedIn: ${p.linkedin || ""}`,
    `GitHub: ${p.github || ""}`,
    `Website: ${p.website || ""}`,
    `Address: ${p.address || ""}`,
    `Summary:\n${p.summary || ""}`,
    `Skills: ${(resume.skills || []).join(", ")}`,
    joinItems("Experience", resume.experience || []),
    joinItems("Education", resume.education || []),
    joinItems("Projects", resume.projects || []),
    joinItems("Certifications", resume.certifications || []),
  ].join("\n\n");
};

function AuthPage({ type }) {
  const { login, signup } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const error = validateAuthForm(form, type);
    if (error) return toast.error(error);
    try {
      setLoading(true);
      if (type === "login") await login({ email: form.email, password: form.password });
      else await signup({ name: form.name, email: form.email, password: form.password });
      toast.success(type === "login" ? "Login successful." : "Account created.");
      nav("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Authentication failed. Check API URL and backend env config.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl rounded-3xl border border-gray-200 bg-white/90 backdrop-blur-xl shadow-[0_30px_90px_-40px_rgba(30,64,175,0.35)] overflow-hidden grid lg:grid-cols-2">
        <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-blue-100">AI Resume Builder</div>
            <h1 className="mt-4 text-4xl leading-tight font-serif">Build ATS-ready resumes that stand out.</h1>
            <p className="mt-4 text-blue-50 text-sm leading-6">A clean, professional workspace for creating, refining, and exporting resumes with AI-powered guidance.</p>
          </div>
          <p className="text-sm text-blue-100">Trusted by job seekers to create clear, recruiter-friendly resumes.</p>
        </div>
        <form onSubmit={submit} className="w-full p-7 sm:p-10 space-y-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-gray-500 uppercase">Welcome</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900">{type === "login" ? "Sign in to your account" : "Create your account"}</h2>
            <p className="mt-2 text-sm text-gray-600">{type === "login" ? "Continue building your professional resume." : "Start building polished resumes in minutes."}</p>
          </div>
          {type === "signup" && <input className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
          <input className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {type === "signup" && <input type="password" className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Confirm Password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />}
          <button disabled={loading} className="w-full rounded-xl bg-blue-600 text-white py-3 font-medium hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed">
            {loading ? "Please wait..." : type === "login" ? "Login" : "Create Account"}
          </button>
          <p className="text-sm text-gray-600">{type === "login" ? <>Don&apos;t have an account? <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-700">Sign up</Link></> : <>Already have an account? <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700">Login</Link></>}</p>
        </form>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [resumes, setResumes] = useState([]);
  useEffect(() => {
    http.get("/resumes").then((r) => setResumes(r.data)).catch(() => toast.error("Failed loading resumes."));
  }, [toast]);
  const sortedResumes = [...resumes].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  const latestResume = sortedResumes[0] || null;

  const getCompleteness = (resume) => {
    if (!resume) return 0;
    const checks = [
      Boolean(resume.title?.trim()),
      Boolean(resume.personal?.fullName?.trim()),
      Boolean(resume.personal?.email?.trim()),
      Boolean(resume.personal?.summary?.trim()),
      Boolean((resume.skills || []).length),
      Boolean((resume.experience || []).some((x) => x.title?.trim() || x.description?.trim())),
      Boolean((resume.education || []).some((x) => x.title?.trim() || x.subtitle?.trim())),
      Boolean((resume.projects || []).some((x) => x.title?.trim() || x.description?.trim())),
    ];
    const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
    return Number.isNaN(score) ? 0 : score;
  };

  const completeness = getCompleteness(latestResume);
  const firstResumeId = latestResume?._id;
  const aiSuggestions = [
    !latestResume?.personal?.summary?.trim() ? "Improve summary by tailoring it to your target role and impact." : null,
    !(latestResume?.experience || []).some((x) => (x.bullets || []).length) ? "Add measurable achievements in experience bullets (%, $, time saved)." : null,
    !(latestResume?.skills || []).length ? "Include role-relevant skills to improve ATS matching." : null,
    !(latestResume?.projects || []).some((x) => x.title?.trim()) ? "Add one strong project with scope, stack, and outcome." : null,
  ].filter(Boolean);
  const suggestionsForScroll = aiSuggestions.length ? aiSuggestions : ["Your resume looks complete. Continue tailoring keywords for each role."];
  const testimonials = [
    { name: "Priya S.", role: "Student", text: "This helped me land my first job!", avatar: "PS" },
    { name: "Arjun K.", role: "Developer", text: "ATS score feature is amazing and practical.", avatar: "AK" },
    { name: "Neha R.", role: "Designer", text: "Very clean and easy to use. Love the flow.", avatar: "NR" },
    { name: "Rahul M.", role: "Engineer", text: "I built multiple versions quickly for different roles.", avatar: "RM" },
  ];

  const createResume = async () => {
    try {
      const payload = { ...defaultResume, personal: { ...defaultResume.personal, fullName: user?.name || "", email: user?.email || "" } };
      const { data } = await http.post("/resumes", payload);
      toast.success("New resume created.");
      nav(`/resume/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to create resume.");
    }
  };

  const downloadResume = async (id) => {
    try {
      const { data } = await http.get(`/resumes/${id}`);
      const filename = `${(data?.title || "resume").replace(/[^\w-]+/g, "_")}.json`;
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Resume downloaded.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to download resume.");
    }
  };

  const deleteResume = async (id) => {
    try {
      await http.delete(`/resumes/${id}`);
      setResumes((prev) => prev.filter((r) => r._id !== id));
      toast.success("Resume deleted.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to delete resume.");
    }
  };

  return (
    <div className="min-h-screen w-full px-6 py-8 md:px-10 lg:px-16">
      <div className="w-full space-y-7">
        <div className="rounded-3xl border border-gray-200 bg-white px-6 py-5 shadow-md backdrop-blur">
          <div className="flex flex-wrap justify-between gap-4 items-center">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-gray-500">Dashboard</div>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">Welcome back, {user?.name || "User"}</h1>
              <p className="mt-1 text-sm text-gray-600">Create polished ATS-friendly resumes with an elegant editing experience.</p>
            </div>
            <button onClick={() => { logout(); nav("/login"); }} className="rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-200">
              Logout
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-blue-200 bg-gradient-to-r from-blue-500 to-indigo-500 p-7 sm:p-8 text-white shadow-md">
          <p className="text-xs uppercase tracking-[0.18em] text-blue-100">Create Resume</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-serif">Build your next opportunity-ready resume</h2>
          <p className="mt-2 text-sm text-blue-50 max-w-2xl">Start from a structured template, refine with AI suggestions, and export a clean ATS-compatible PDF in minutes.</p>
          <button onClick={createResume} className="mt-5 rounded-xl bg-white text-blue-700 px-5 py-3 text-sm font-semibold hover:bg-blue-50">
            Create New Resume
          </button>
        </div>

        <section className="space-y-4 animate-fade-in-up">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-semibold tracking-tight text-gray-900">Resume Insights</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-md transition duration-300 hover:scale-[1.02] hover:shadow-lg">
              <p className="text-xs uppercase tracking-[0.16em] text-gray-500">ATS Score</p>
              <p className="mt-3 text-3xl font-semibold text-gray-900">{completeness}</p>
              <p className="text-sm text-gray-600 mt-1">Estimated from current resume quality.</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-md transition duration-300 hover:scale-[1.02] hover:shadow-lg">
              <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Resume Completeness</p>
              <p className="mt-3 text-3xl font-semibold text-gray-900">{completeness}%</p>
              <div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${completeness}%` }} />
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-md transition duration-300 hover:scale-[1.02] hover:shadow-lg">
              <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Last Updated</p>
              <p className="mt-3 text-lg font-semibold text-gray-900">{latestResume ? new Date(latestResume.updatedAt).toLocaleDateString() : "--"}</p>
              <p className="text-sm text-gray-600 mt-1">Most recent resume activity.</p>
            </div>
          </div>
        </section>

        <div className="grid lg:grid-cols-3 gap-6 animate-fade-in-up delay-100">
          <div className="space-y-6 lg:col-span-2">
            <section id="my-resumes-section" className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">My Resumes</h2>
              </div>
              <p className="mt-1 text-sm text-gray-600">Manage and continue editing your resumes.</p>
              <div className="mt-4 auto-scroll overflow-x-auto scroll-smooth pb-2">
                <div className={`flex gap-4 ${sortedResumes.length > 2 ? "auto-scroll-track min-w-max pr-2" : ""}`}>
                  {(sortedResumes.length ? [...sortedResumes, ...sortedResumes] : []).map((r, idx) => (
                    <div key={`${r._id}-${idx}`} className="w-[280px] shrink-0 rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-md transition duration-300 hover:scale-[1.02] hover:shadow-lg">
                    <div className="font-medium text-gray-900">{r.title || "Untitled Resume"}</div>
                    <div className="mt-1 text-xs text-gray-500">Last edited {new Date(r.updatedAt).toLocaleDateString()}</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => nav(`/resume/${r._id}`)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 text-white px-3 py-2 text-xs font-medium hover:bg-blue-700">
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button onClick={() => downloadResume(r._id)} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-xs font-medium text-gray-800 hover:bg-gray-200">
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                      <button onClick={() => deleteResume(r._id)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100">
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                  ))}
                  {!sortedResumes.length ? <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">No resumes yet. Create one to get started.</div> : null}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">AI Suggestions</h2>
              </div>
              <div className="mt-4 auto-scroll overflow-x-auto scroll-smooth pb-2">
                <div className="flex gap-4 auto-scroll-track min-w-max pr-2">
                  {[...suggestionsForScroll, ...suggestionsForScroll].map((tip, idx) => (
                  <div key={idx} className="w-[320px] shrink-0 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 shadow-md transition duration-300 hover:scale-[1.02] hover:shadow-lg">
                    {tip}
                  </div>
                ))}
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
              </div>
              <div className="mt-4 grid gap-2.5">
                <button onClick={createResume} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-blue-700">
                  <Plus className="h-4 w-4" />
                  Create Resume
                </button>
                <button onClick={() => firstResumeId ? nav(`/resume/${firstResumeId}`) : toast.info("Create a resume first to analyze.")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-200">
                  <Brain className="h-4 w-4" />
                  Analyze Resume
                </button>
                <button onClick={() => firstResumeId ? downloadResume(firstResumeId) : toast.info("Create a resume first to download.")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-200">
                  <Download className="h-4 w-4" />
                  Download Resume
                </button>
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
              <h2 className="text-lg font-semibold text-gray-900">Resume Tips</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
                <li className="rounded-lg bg-gray-100 px-3 py-2">Keep your resume under one page when possible.</li>
                <li className="rounded-lg bg-gray-100 px-3 py-2">Use strong action verbs at the start of bullet points.</li>
                <li className="rounded-lg bg-gray-100 px-3 py-2">Customize your resume for each job description.</li>
                <li className="rounded-lg bg-gray-100 px-3 py-2">Prioritize measurable impact in each experience entry.</li>
                <li className="rounded-lg bg-gray-100 px-3 py-2">Use clear headings and clean formatting for ATS parsing.</li>
              </ul>
            </section>

          </div>
        </div>

        <section className="rounded-xl border border-gray-200 bg-gray-50 p-6 shadow-md animate-fade-in-up delay-200">
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900">What Our Users Say</h2>
          <p className="mt-1 text-sm text-gray-600">Real feedback from learners and professionals using the platform.</p>
          <div className="mt-5 auto-scroll overflow-x-auto scroll-smooth pb-2">
            <div className="flex gap-4 auto-scroll-track min-w-max pr-2">
              {[...testimonials, ...testimonials].map((item, idx) => (
                <div key={`${item.name}-${idx}`} className="w-[320px] shrink-0 rounded-xl border border-gray-200 bg-white p-5 shadow-md transition duration-300 hover:scale-[1.02] hover:shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-semibold flex items-center justify-center">{item.avatar}</div>
                    <div>
                      <div className="font-semibold text-gray-900">{item.name}</div>
                      <div className="text-xs text-gray-500">{item.role}</div>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-gray-600 leading-6">"{item.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="rounded-2xl bg-gray-900 px-6 py-8 text-gray-300 animate-fade-in-up delay-300">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold text-white">AI Resume Builder</div>
              <p className="mt-1 text-sm text-gray-400">Build job-ready resumes with confidence.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <button className="text-gray-300 hover:text-white">About</button>
              <button className="text-gray-300 hover:text-white">Contact</button>
              <button className="text-gray-300 hover:text-white">Privacy Policy</button>
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-gray-700 p-2 hover:border-gray-500"><Globe className="h-4 w-4" /></button>
              <button className="rounded-lg border border-gray-700 p-2 hover:border-gray-500"><Mail className="h-4 w-4" /></button>
              <button className="rounded-lg border border-gray-700 p-2 hover:border-gray-500"><MessageCircle className="h-4 w-4" /></button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Builder() {
  const { id } = useParams();
  const toast = useToast();
  const [resume, setResume] = useState(defaultResume);
  const [analysis, setAnalysis] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [showRequiredModal, setShowRequiredModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [roleInput, setRoleInput] = useState("");
  const [previousSummary, setPreviousSummary] = useState("");
  useEffect(() => { http.get(`/resumes/${id}`).then((r) => setResume(r.data)).catch(() => toast.error("Could not load resume.")); }, [id, toast]);
  const save = async (next, silent = false) => {
    const validationError = validateResume(next);
    setResume(next);
    if (validationError) {
      if (!silent) toast.error(validationError);
      return;
    }
    try {
      await http.put(`/resumes/${id}`, next);
      if (!silent) toast.success("Resume saved.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to save resume.");
    }
  };
  const runAnalyze = async (roleToUse) => {
    const validationError = validateResume(resume);
    if (validationError) return toast.error(validationError);
    const missing = requiredForAI(resume);
    if (missing.length) {
      setShowRequiredModal(true);
      return;
    }
    try {
      const resumeText = toResumeText(resume);
      if (!resumeText.trim()) return toast.error("Resume content is empty.");
      const res = await http.post("/ai/analyze", { role: roleToUse, resumeText });
      const payload = res.data?.data ?? res.data;
      const normalized = {
        atsScore: payload?.atsScore ?? "N/A",
        suggestions: payload?.improvements || payload?.suggestions || [],
        changes: payload?.suggestedChanges || payload?.changes || [],
        improvedSummary: payload?.improvedSummary || "",
      };
      setAnalysis(normalized);
      setPreviousSummary(resume.personal?.summary || "");
      setShowComparisonModal(true);
      toast.success("AI analysis completed.");
    } catch (err) {
      toast.error(err.response?.data?.message || "AI analysis failed.");
    }
  };

  const onAISuggestion = () => {
    const missing = requiredForAI(resume);
    if (missing.length) return setShowRequiredModal(true);
    setShowRoleModal(true);
  };

  const onCheckATS = () => {
    const missing = requiredForAI(resume);
    if (missing.length) return setShowRequiredModal(true);
    setShowRoleModal(true);
  };

  const onRoleSubmit = async () => {
    if (!roleInput.trim()) return toast.error("Please enter a role.");
    setShowRoleModal(false);
    await runAnalyze(roleInput.trim());
  };

  const onGenerateMore = async () => {
    if (!roleInput.trim()) return;
    await runAnalyze(`${roleInput.trim()} (provide a stronger improved version)`);
  };

  const onApplyChanges = async () => {
    if (!analysis?.improvedSummary) return setShowComparisonModal(false);
    const next = { ...resume, personal: { ...resume.personal, summary: analysis.improvedSummary } };
    await save(next);
    setShowComparisonModal(false);
  };

  const download = async () => {
    try {
      const validationError = validateResume(resume);
      if (validationError) return toast.error(validationError);
      const node = document.getElementById("resume-preview");
      if (!node) return toast.error("Preview not found.");
      const canvas = await html2canvas(node, { scale: 2, backgroundColor: "#ffffff" });
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const width = 210;
      const height = (canvas.height * width) / canvas.width;
      pdf.addImage(img, "PNG", 0, 0, width, height);
      pdf.save("resume.pdf");
      toast.success("PDF downloaded.");
    } catch {
      toast.error("PDF download failed.");
    }
  };
  return (
    <div className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-[1400px] space-y-5">
        <div className="rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-md backdrop-blur flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Resume Builder</p>
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900">{resume.title || "Untitled Resume"}</h2>
          </div>
          <div className="min-w-44">
            <div className="text-xs text-gray-500 mb-1">ATS Score</div>
            <div className="h-2.5 w-full bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300" style={{ width: `${Number(analysis?.atsScore || 0)}%` }} />
            </div>
            <div className="text-sm font-semibold text-gray-700 mt-1">{analysis?.atsScore ?? "--"} / 100</div>
          </div>
        </div>

        <div className="grid xl:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] gap-6">
          <div className="rounded-xl border border-gray-200 bg-white shadow-md overflow-hidden h-[calc(100vh-11.5rem)]">
          <ResumeForm
            resume={resume}
            setResume={setResume}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        </div>
          <div className="rounded-xl border border-gray-200 bg-white shadow-md p-4 sm:p-5 flex flex-col gap-4">
            <div className="rounded-xl border border-gray-200 bg-gray-100 p-3.5 flex flex-wrap items-center gap-2">
              <button onClick={() => save(resume)} className="rounded-xl bg-blue-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-blue-700">Save Resume</button>
              <button onClick={download} className="rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-indigo-700">Download PDF</button>
              <button onClick={onAISuggestion} className="rounded-xl bg-blue-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-blue-700">AI Suggestion</button>
              <button onClick={onCheckATS} className="rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-indigo-700">Check ATS Score</button>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 overflow-auto max-h-[calc(100vh-19rem)]">
              <ResumePreview resume={resume} />
            </div>
          </div>
        </div>
      </div>

      {showRequiredModal ? (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-2xl">
            <div className="text-red-600 text-lg font-semibold">Please fill all required fields before proceeding</div>
            <p className="text-sm text-gray-600 mt-2">Required: Name, Email, Summary, Education, Experience, Skills, Projects.</p>
            <button onClick={() => setShowRequiredModal(false)} className="mt-4 rounded-xl bg-blue-600 text-white px-4 py-2.5 hover:bg-blue-700">OK</button>
          </div>
        </div>
      ) : null}

      {showRoleModal ? (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900">What role are you applying for?</h3>
            <input className="mt-3 w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" value={roleInput} onChange={(e) => setRoleInput(e.target.value)} placeholder="e.g. Software Engineer" />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowRoleModal(false)} className="rounded-xl border border-gray-200 bg-gray-100 px-3 py-2.5 text-gray-800 hover:bg-gray-200">Cancel</button>
              <button onClick={onRoleSubmit} className="rounded-xl bg-blue-600 text-white px-3 py-2.5 hover:bg-blue-700">Continue</button>
            </div>
          </div>
        </div>
      ) : null}

      {showComparisonModal && analysis ? (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900">AI Suggestions & Changes</h3>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">Old Summary</div>
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700 whitespace-pre-wrap">{previousSummary || "-"}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-700 mb-1">New Summary</div>
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-gray-800 whitespace-pre-wrap">{analysis.improvedSummary || previousSummary || "-"}</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm font-medium text-gray-700">Suggestions</div>
              <ul className="list-disc pl-5 mt-1 text-sm text-gray-700 space-y-1">
                {(analysis.suggestions || []).map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button onClick={onApplyChanges} className="rounded-xl bg-blue-600 text-white px-3 py-2.5 hover:bg-blue-700">Apply Changes</button>
              <button onClick={onGenerateMore} className="rounded-xl bg-blue-600 text-white px-3 py-2.5 hover:bg-blue-700">Generate More Suggestions</button>
              <button onClick={() => setShowComparisonModal(false)} className="rounded-xl border border-gray-200 bg-gray-100 px-3 py-2.5 text-gray-800 hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return <Routes><Route path="/" element={<Navigate to="/dashboard" replace />} /><Route path="/login" element={<AuthPage type="login" />} /><Route path="/signup" element={<AuthPage type="signup" />} /><Route path="/dashboard" element={<Protected><Dashboard /></Protected>} /><Route path="/resume/:id" element={<Protected><Builder /></Protected>} /></Routes>;
}
