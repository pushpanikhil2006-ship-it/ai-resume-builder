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
import { Brain, Download, FileText, Globe, Mail, MessageCircle, Pencil, Plus, Save, Sparkles, Target, Trash2, TrendingUp } from "lucide-react";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5001/api";
const apiBaseUrl = apiUrl.endsWith("/api") ? apiUrl : `${apiUrl}/api`;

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
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl mb-4 shadow-lg">
              <span className="text-white text-2xl font-bold">R</span>
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              {type === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-gray-600 text-sm">
              {type === "login" 
                ? "Sign in to continue building your professional resume" 
                : "Start creating ATS-ready resumes in minutes"
              }
            </p>
          </div>

          {/* Form */}
          <form onSubmit={submit} className="space-y-5">
            {type === "signup" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                  placeholder="John Doe"
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input 
                type="email" 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                placeholder="john@example.com"
                value={form.email} 
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input 
                type="password" 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                placeholder="••••••••••"
                value={form.password} 
                onChange={(e) => setForm({ ...form, password: e.target.value })} 
              />
            </div>
            
            {type === "signup" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                <input 
                  type="password" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                  placeholder="••••••••••"
                  value={form.confirmPassword} 
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} 
                />
              </div>
            )}
            
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-medium py-3 px-4 rounded-lg hover:from-indigo-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  Please wait...
                </span>
              ) : (
                type === "login" ? "Sign in" : "Create account"
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="text-center mt-6 pt-6 border-t border-neutral-200">
            <p className="text-sm text-gray-600">
              {type === "login" ? (
                <>Don't have an account?{" "}
                  <Link to="/signup" className="font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
                    Sign up
                  </Link>
                </>
              ) : (
                <>Already have an account?{" "}
                  <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [isCreatingResume, setIsCreatingResume] = useState(false);
  
  useEffect(() => {
    const loadResumes = async () => {
      try {
        const response = await http.get("/resumes");
        setResumes(prev => {
          const newResumes = response.data || [];
          const filteredResumes = newResumes.filter((newResume, index, self) => 
            self.findIndex(r => r._id === newResume._id) === index
          );
          return filteredResumes;
        });
      } catch (error) {
        toast.error("Failed loading resumes.");
      }
    };
    
    loadResumes();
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
    if (isCreatingResume) {
      return;
    }
    
    setIsCreatingResume(true);
    
    try {
      const payload = { ...defaultResume, personal: { ...defaultResume.personal, fullName: user?.name || "", email: user?.email || "" } };
      const { data } = await http.post("/resumes", payload);
      toast.success("New resume created.");
      nav(`/resume/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to create resume.");
    } finally {
      setIsCreatingResume(false);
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
    <div className="min-h-screen bg-gray-50">
      <div className="w-full px-6 py-8 md:px-10 lg:px-16">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-gray-600 mb-1">Dashboard</div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">
                  Welcome back, <span className="text-indigo-600">{user?.name || "User"}</span>
                </h1>
                <p className="text-gray-600 text-sm mt-1">Create polished ATS-friendly resumes with AI-powered guidance</p>
              </div>
              <button 
                onClick={() => { logout(); nav("/login"); }} 
                className="px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Hero Section */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-600 p-8 md:p-12 text-white shadow-xl">
            <div className="relative z-10">
              <div className="max-w-3xl">
                <div className="text-sm font-medium text-indigo-100 mb-2">Create Resume</div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Build your next opportunity-ready resume
                </h2>
                <p className="text-indigo-100 text-base mb-8 max-w-2xl leading-relaxed">
                  Start from a structured template, refine with AI suggestions, and export a clean ATS-compatible PDF in minutes.
                </p>
                <button 
                  onClick={createResume} 
                  disabled={isCreatingResume}
                  className="bg-white text-indigo-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-[1.02] shadow-lg"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  {isCreatingResume ? "Creating..." : "Create Resume"}
                </button>
              </div>
            </div>
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-32 translate-x-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-24 -translate-x-24"></div>
          </div>

          <section className="space-y-4 animate-fade-in-up">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-semibold tracking-tight text-gray-900">Resume Insights</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                <p className="text-xs uppercase tracking-[0.16em] text-gray-500">ATS Score</p>
                <p className="mt-3 text-3xl font-semibold text-gray-900">{completeness}</p>
                <p className="text-sm text-gray-600 mt-1">Estimated from current resume quality.</p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Resume Completeness</p>
                <p className="mt-3 text-3xl font-semibold text-gray-900">{completeness}%</p>
                <div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 transition-all duration-300" style={{ width: `${completeness}%` }} />
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Last Updated</p>
                <p className="mt-3 text-lg font-semibold text-gray-900">{latestResume ? new Date(latestResume.updatedAt).toLocaleDateString() : "--"}</p>
                <p className="text-sm text-gray-600 mt-1">Most recent resume activity.</p>
              </div>
            </div>
          </section>

          <div className="grid lg:grid-cols-3 gap-6 animate-fade-in-up delay-100">
            <div className="space-y-6 lg:col-span-2">
              <section id="my-resumes-section" className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-gray-900">My Resumes</h2>
                </div>
                <p className="mt-1 text-sm text-gray-600">Manage and continue editing your resumes.</p>
                <div className="mt-4 auto-scroll overflow-x-auto scroll-smooth pb-2">
                  <div className={`flex gap-4 ${sortedResumes.length > 2 ? "auto-scroll-track min-w-max pr-2" : ""}`}>
                    {sortedResumes.map((r, idx) => (
                      <div key={`${r._id}-${idx}`} className="w-[280px] shrink-0 rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-4 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                        <div className="font-medium text-gray-900">{r.title || "Untitled Resume"}</div>
                        <div className="mt-1 text-xs text-gray-500">Last edited {new Date(r.updatedAt).toLocaleDateString()}</div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button onClick={() => nav(`/resume/${r._id}`)} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-3 py-2 text-xs font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200">
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button onClick={() => downloadResume(r._id)} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-xs font-medium text-gray-800 hover:bg-gray-200 transition-all duration-200">
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </button>
                          <button onClick={() => deleteResume(r._id)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 transition-all duration-200">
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

              <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-cyan-600" />
                  <h2 className="text-lg font-semibold text-gray-900">AI Suggestions</h2>
                </div>
                <div className="mt-4 auto-scroll overflow-x-auto scroll-smooth pb-2">
                  <div className="flex gap-4 auto-scroll-track min-w-max pr-2">
                    {suggestionsForScroll.map((tip, idx) => (
                      <div key={idx} className="w-[320px] shrink-0 rounded-xl border border-gray-200 bg-gradient-to-br from-cyan-50 to-white p-4 text-sm text-gray-700 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                        {tip}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
                </div>
                <div className="mt-4 grid gap-2.5">
                  <button onClick={createResume} disabled={isCreatingResume} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2.5 text-sm font-medium hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]">
                    <Plus className="h-4 w-4" />
                    {isCreatingResume ? "Creating..." : "Create Resume"}
                  </button>
                  <button onClick={() => firstResumeId ? nav(`/resume/${firstResumeId}`) : toast.info("Create a resume first to analyze.")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-200 transition-all duration-200">
                    <Brain className="h-4 w-4" />
                    Analyze Resume
                  </button>
                  <button onClick={() => firstResumeId ? downloadResume(firstResumeId) : toast.info("Create a resume first to download.")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-200 transition-all duration-200">
                    <Download className="h-4 w-4" />
                    Download Resume
                  </button>
                </div>
              </section>
            </div>
          </div>

          <section className="rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-6 shadow-lg animate-fade-in-up delay-200">
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900">What Our Users Say</h2>
            <p className="mt-1 text-sm text-gray-600">Real feedback from learners and professionals using the platform.</p>
            <div className="mt-5 auto-scroll overflow-x-auto scroll-smooth pb-2">
              <div className="flex gap-4 auto-scroll-track min-w-max pr-2">
                {testimonials.map((item, idx) => (
                  <div key={`${item.name}-${idx}`} className="w-[320px] shrink-0 rounded-xl border border-gray-200 bg-white p-5 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm font-semibold flex items-center justify-center">{item.avatar}</div>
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

        <footer className="rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-600 px-6 py-8 text-white animate-fade-in-up delay-300 shadow-xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold text-white">AI Resume Builder</div>
              <p className="mt-1 text-sm text-indigo-100">Build job-ready resumes with confidence.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <button className="text-indigo-100 hover:text-white transition-colors duration-200">About</button>
              <button className="text-indigo-100 hover:text-white transition-colors duration-200">Contact</button>
              <button className="text-indigo-100 hover:text-white transition-colors duration-200">Privacy Policy</button>
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-white/30 bg-white/10 p-2 hover:bg-white/20 hover:border-white/40 transition-all duration-200"><Globe className="h-4 w-4 text-white" /></button>
              <button className="rounded-lg border border-white/30 bg-white/10 p-2 hover:bg-white/20 hover:border-white/40 transition-all duration-200"><Mail className="h-4 w-4 text-white" /></button>
              <button className="rounded-lg border border-white/30 bg-white/10 p-2 hover:bg-white/20 hover:border-white/40 transition-all duration-200"><MessageCircle className="h-4 w-4 text-white" /></button>
            </div>
          </div>
        </footer>
        </div>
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

  useEffect(() => {
    const loadResume = async () => {
      try {
        const response = await http.get(`/resumes/${id}`);
        setResume(response.data);
      } catch (error) {
        toast.error("Could not load resume.");
      }
    };
    loadResume();
  }, [id]);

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
      
      const token = localStorage.getItem("token");
      const response = await fetch(`${apiBaseUrl}/pdf/download`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ resume })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      
      window.URL.revokeObjectURL(url);
      toast.success("PDF downloaded.");
    } catch (error) {
      console.error("PDF download error:", error);
      toast.error("PDF download failed.");
    }
  };
  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-xl backdrop-blur flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-indigo-600 font-semibold">Resume Builder</p>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">{resume.title || "Untitled Resume"}</h2>
          </div>
          <div className="min-w-52">
            <div className="text-sm font-medium text-gray-600 mb-2">ATS Score</div>
            <div className="relative">
              <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 transition-all duration-500 shadow-lg" style={{ width: `${Number(analysis?.atsScore || 0)}%` }} />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white shadow-lg flex items-center justify-center">
                <span className="text-xs font-bold text-gray-900">{analysis?.atsScore ?? "--"}</span>
              </div>
            </div>
            <div className="mt-2 text-center">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                (analysis?.atsScore >= 80) ? 'bg-green-100 text-green-800' :
                (analysis?.atsScore >= 60) ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {analysis?.atsScore >= 80 ? 'Excellent' :
                 analysis?.atsScore >= 60 ? 'Good' :
                 'Needs Improvement'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid xl:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] gap-6">
          <div className="rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden h-[calc(100vh-12rem)]">
            <ResumeForm
              resume={resume}
              setResume={setResume}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white shadow-xl p-6 flex flex-col gap-4">
            <div className="rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 p-4 flex flex-wrap items-center gap-3 shadow-md">
              <button onClick={() => save(resume)} className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 text-sm font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-[1.03] shadow-lg">
                <Save className="h-4 w-4 mr-2" />
                Save Resume
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button onClick={download} className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-3 text-sm font-medium hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-[1.03] shadow-lg">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </button>
              <button onClick={onAISuggestion} className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 text-sm font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-[1.03] shadow-lg">
                <Sparkles className="h-4 w-4 mr-2" />
                AI Suggestion
              </button>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white p-6 overflow-auto max-h-[calc(100vh-20rem)]">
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
            <button onClick={() => setShowRequiredModal(false)} className="mt-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2.5 hover:from-red-700 hover:to-red-800 transition-all duration-200 transform hover:scale-[1.02]">OK</button>
          </div>
        </div>
      ) : null}

      {showRoleModal ? (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900">What role are you applying for?</h3>
            <input className="mt-3 w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200" value={roleInput} onChange={(e) => setRoleInput(e.target.value)} placeholder="e.g. Software Engineer" />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowRoleModal(false)} className="rounded-xl border border-gray-200 bg-gray-100 px-3 py-2.5 text-gray-800 hover:bg-gray-200 transition-all duration-200">Cancel</button>
              <button onClick={onRoleSubmit} className="rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-3 py-2.5 hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 transform hover:scale-[1.02]">Continue</button>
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
                <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-3 text-sm text-gray-800 whitespace-pre-wrap">{analysis.improvedSummary || previousSummary || "-"}</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm font-medium text-gray-700">Suggestions</div>
              <ul className="list-disc pl-5 mt-1 text-sm text-gray-700 space-y-1">
                {(analysis.suggestions || []).map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button onClick={onApplyChanges} className="rounded-xl bg-gradient-to-r from-green-600 to-green-700 text-white px-3 py-2.5 hover:from-green-700 hover:to-green-800 transition-all duration-200 transform hover:scale-[1.02]">Apply Changes</button>
              <button onClick={onGenerateMore} className="rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-3 py-2.5 hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 transform hover:scale-[1.02]">Generate More Suggestions</button>
              <button onClick={() => setShowComparisonModal(false)} className="rounded-xl border border-gray-200 bg-gray-100 px-3 py-2.5 text-gray-800 hover:bg-gray-200 transition-all duration-200">Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<AuthPage type="login" />} />
      <Route path="/signup" element={<AuthPage type="signup" />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/resume/:id" element={<Protected><Builder /></Protected>} />
    </Routes>
  );
}
