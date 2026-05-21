/* eslint-disable no-unused-vars */
import { cloneElement, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  FileText,
  GraduationCap,
  Sparkles,
  User,
  Wrench,
  Plus,
  Trash2,
} from "lucide-react";

const inputClass =
  "w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gradient-to-r from-white to-gray-50 text-gray-900 placeholder:text-gray-400 transition-all duration-200 shadow-sm";
const labelClass = "block text-sm font-semibold text-gray-700 mb-3";

const TabButton = ({ active, icon: IconComponent, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-3 whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold transition-all duration-300 transform hover:scale-[1.03] ${
      active ? "bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-600 text-white shadow-xl" : "text-gray-600 hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-200"
    }`}
  >
    <IconComponent className="h-4 w-4" />
    {label}
  </button>
);

const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-6">
    <div className="text-xl font-bold tracking-tight text-gray-900 border-b border-indigo-200 pb-2">{title}</div>
    {subtitle ? <div className="text-sm text-gray-600 mt-3">{subtitle}</div> : null}
  </div>
);

const Field = ({ label, children, id }) => {
  const safeId =
    id ||
    `field-${String(label)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}`;
  const child = cloneElement(children, { id: safeId, "aria-label": label });
  return (
    <div>
      <label htmlFor={safeId} className={labelClass}>
        {label}
      </label>
      {child}
    </div>
  );
};

const SkillTags = ({ skills, onChange }) => {
  const [value, setValue] = useState("");
  const add = () => {
    const v = value.trim();
    if (!v) return;
    const next = Array.from(new Set([...(skills || []), v]));
    onChange(next);
    setValue("");
  };
  const remove = (skill) => onChange((skills || []).filter((s) => s !== skill));
  return (
    <div>
      <div className="flex gap-2">
        <input
          className={inputClass}
          placeholder="Add a skill (e.g., Node.js)"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" onClick={add} className="rounded-xl bg-blue-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-blue-700">
          Add
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {(skills || []).map((s) => (
          <span key={s} className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm">
            {s}
            <button type="button" className="text-gray-500 hover:text-gray-800" onClick={() => remove(s)}>
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

const ItemEditor = ({ item, onChange, onRemove, kindLabel, isCertification = false }) => (
  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-md hover:shadow-lg transition-shadow">
    <div className="grid sm:grid-cols-3 gap-3">
      <Field label={isCertification ? "Certification Name" : `${kindLabel} Title`}>
        <input className={inputClass} value={item.title || ""} onChange={(e) => onChange({ ...item, title: e.target.value })} />
      </Field>
      <Field label={isCertification ? "Issuing Organization" : "Subtitle"}>
        <input className={inputClass} value={item.subtitle || ""} onChange={(e) => onChange({ ...item, subtitle: e.target.value })} />
      </Field>
      <Field label={isCertification ? "Year (optional)" : "Year / Range"}>
        <input className={inputClass} value={item.year || ""} onChange={(e) => onChange({ ...item, year: e.target.value })} />
      </Field>
    </div>
    {!isCertification ? (
      <>
        <div className="mt-3">
          <Field label="Description">
            <textarea className={inputClass} rows={3} value={item.description || ""} onChange={(e) => onChange({ ...item, description: e.target.value })} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Bullets (one per line)">
            <textarea
              className={inputClass}
              rows={3}
              value={(item.bullets || []).join("\n")}
              onChange={(e) => onChange({ ...item, bullets: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })}
            />
          </Field>
        </div>
      </>
    ) : null}
    <div className="mt-3 flex justify-end">
      <button type="button" onClick={onRemove} className="inline-flex items-center gap-2 text-sm text-red-600 hover:text-red-700">
        <Trash2 className="h-4 w-4" />
        Remove
      </button>
    </div>
  </div>
);

const DynamicList = ({ items, onChange, kindLabel, isCertification = false }) => {
  const blank = useMemo(() => ({ title: "", subtitle: "", year: "", description: "", bullets: [] }), []);
  const add = () => onChange([...(items || []), blank]);
  const update = (idx, next) => onChange((items || []).map((it, i) => (i === idx ? next : it)));
  const remove = (idx) => onChange((items || []).filter((_, i) => i !== idx));
  return (
    <div className="space-y-4">
      {(items || []).map((item, idx) => (
        <ItemEditor
          key={`${kindLabel}-${idx}`}
          kindLabel={kindLabel}
          isCertification={isCertification}
          item={item}
          onChange={(next) => update(idx, next)}
          onRemove={() => remove(idx)}
        />
      ))}
      <button type="button" onClick={add} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-blue-700">
        <Plus className="h-4 w-4" />
        Add {kindLabel}
      </button>
    </div>
  );
};

export function ResumeForm({
  resume,
  setResume,
  activeTab,
  setActiveTab,
}) {
  const tabs = [
    { id: "personal", label: "Personal", icon: User },
    { id: "summary", label: "Summary", icon: FileText },
    { id: "skills", label: "Skills", icon: Wrench },
    { id: "experience", label: "Experience", icon: Briefcase },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "projects", label: "Projects", icon: Sparkles },
    { id: "certifications", label: "Certifications", icon: Award },
  ];

  const p = resume.personal || {};

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex space-x-1 p-2 overflow-x-auto">
          {tabs.map((t) => (
            <TabButton key={t.id} active={activeTab === t.id} icon={t.icon} label={t.label} onClick={() => setActiveTab(t.id)} />
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 sm:p-7">
        <div className="mb-6">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Editor</div>
          <div className="mt-1 text-xl font-semibold text-gray-900 tracking-tight">Resume Form</div>
          <div className="text-sm text-gray-600 mt-1">Fill sections to generate ATS-friendly resume output.</div>
        </div>

        <div className="space-y-8">
          <Field label="Resume title">
            <input
              className={inputClass}
              placeholder="Resume title"
              value={resume.title || ""}
              onChange={(e) => setResume({ ...resume, title: e.target.value })}
            />
          </Field>

          {activeTab === "personal" ? (
            <div>
              <SectionHeader title="Personal Info" subtitle="Keep it professional and ATS-friendly." />
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Name">
                  <input className={inputClass} value={p.fullName || ""} onChange={(e) => setResume({ ...resume, personal: { ...p, fullName: e.target.value } })} />
                </Field>
                <Field label="Email">
                  <input className={inputClass} value={p.email || ""} onChange={(e) => setResume({ ...resume, personal: { ...p, email: e.target.value } })} />
                </Field>
                <Field label="Phone">
                  <input className={inputClass} value={p.phone || ""} onChange={(e) => setResume({ ...resume, personal: { ...p, phone: e.target.value } })} />
                </Field>
                <Field label="Address">
                  <input className={inputClass} value={p.address || ""} onChange={(e) => setResume({ ...resume, personal: { ...p, address: e.target.value } })} />
                </Field>
                <Field label="LinkedIn">
                  <input className={inputClass} value={p.linkedin || ""} onChange={(e) => setResume({ ...resume, personal: { ...p, linkedin: e.target.value } })} />
                </Field>
                <Field label="GitHub">
                  <input className={inputClass} value={p.github || ""} onChange={(e) => setResume({ ...resume, personal: { ...p, github: e.target.value } })} />
                </Field>
                <Field label="Website">
                  <input className={inputClass} value={p.website || ""} onChange={(e) => setResume({ ...resume, personal: { ...p, website: e.target.value } })} />
                </Field>
              </div>
            </div>
          ) : null}

          {activeTab === "summary" ? (
            <div>
              <SectionHeader title="Summary" subtitle="2–4 lines, impact-first, role-specific." />
              <Field label="Summary">
                <textarea
                  className={inputClass}
                  rows={6}
                  value={p.summary || ""}
                  onChange={(e) => setResume({ ...resume, personal: { ...p, summary: e.target.value } })}
                />
              </Field>
            </div>
          ) : null}

          {activeTab === "skills" ? (
            <div>
              <SectionHeader title="Skills" subtitle="Add skills as tags. Keep them relevant to the role." />
              <SkillTags skills={resume.skills || []} onChange={(skills) => setResume({ ...resume, skills })} />
            </div>
          ) : null}

          {activeTab === "experience" ? (
            <div>
              <SectionHeader title="Experience" subtitle="Use action verbs + measurable outcomes." />
              <DynamicList items={resume.experience || []} onChange={(items) => setResume({ ...resume, experience: items })} kindLabel="Experience" />
            </div>
          ) : null}

          {activeTab === "education" ? (
            <div>
              <SectionHeader title="Education" subtitle="Include degree, school, and relevant coursework if needed." />
              <DynamicList items={resume.education || []} onChange={(items) => setResume({ ...resume, education: items })} kindLabel="Education" />
            </div>
          ) : null}

          {activeTab === "projects" ? (
            <div>
              <SectionHeader title="Projects" subtitle="Highlight scope, technologies, and impact." />
              <DynamicList items={resume.projects || []} onChange={(items) => setResume({ ...resume, projects: items })} kindLabel="Project" />
            </div>
          ) : null}

          {activeTab === "certifications" ? (
            <div>
              <SectionHeader title="Certifications" subtitle="Optional section. Add relevant certifications if available." />
              <DynamicList
                items={resume.certifications || []}
                onChange={(items) => setResume({ ...resume, certifications: items })}
                kindLabel="Certification"
                isCertification
              />
            </div>
          ) : null}

        </div>
      </div>
    </div>
  );
}

