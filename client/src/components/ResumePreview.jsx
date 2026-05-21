/* eslint-disable no-unused-vars */
import { Globe, Link2, Mail, MapPin, Phone } from "lucide-react";

const ContactItem = ({ icon: IconComponent, text, href }) => {
  if (!text) return null;
  const content = (
    <span className="inline-flex items-center gap-2 text-sm text-gray-700">
      <IconComponent className="h-4 w-4 text-indigo-600" />
      <span className="break-all">{text}</span>
    </span>
  );
  return href ? (
    <a className="hover:text-indigo-700 transition-colors duration-300" href={href} target="_blank" rel="noreferrer">
      {content}
    </a>
  ) : (
    content
  );
};

const Section = ({ title, children }) => {
  if (!children) return null;
  return (
    <section className="mt-8">
      <h2 className="text-base font-bold text-gray-900 uppercase tracking-wider border-b-2 border-indigo-200 pb-2">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
};

const Item = ({ item }) => {
  if (!item?.title && !item?.description && !(item?.bullets || []).length) return null;
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex-1">
          <div className="text-lg font-semibold text-gray-900">
            {item.title}
            {item.subtitle ? <span className="font-normal text-gray-600"> — {item.subtitle}</span> : null}
          </div>
          {item.year ? <div className="text-sm text-gray-600 bg-indigo-100 px-3 py-1 rounded-full ml-3">{item.year}</div> : null}
        </div>
      </div>
      {item.description ? <p className="mt-2 text-gray-700 leading-relaxed">{item.description}</p> : null}
      {(item.bullets || []).length ? (
        <ul className="mt-3 list-disc pl-6 text-gray-700 space-y-2">
          {item.bullets.map((b, i) => (
            <li key={i} className="text-sm">{b}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

const hasCertifications = (items = []) => items.some((x) => x?.title?.trim() || x?.subtitle?.trim() || x?.year?.trim());

export function ResumePreview({ resume }) {
  const p = resume?.personal || {};
  const contact = [
    { icon: Mail, text: p.email, href: p.email ? `mailto:${p.email}` : null },
    { icon: Phone, text: p.phone },
    { icon: MapPin, text: p.address || p.location },
    { icon: Link2, text: p.linkedin, href: p.linkedin },
    { icon: Link2, text: p.github, href: p.github },
    { icon: Globe, text: p.website, href: p.website },
  ];

  return (
    <div id="resume-preview" className="resume-preview max-w-4xl mx-auto bg-gradient-to-br from-white to-gray-50 p-8 sm:p-10 border border-gray-200 shadow-xl rounded-2xl print:shadow-none print:p-0 print:border-0">
      <header className="border-b border-gray-300 pb-5 mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">{p.fullName || "Your Name"}</h1>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          {contact.map((c, i) => (
            <ContactItem key={i} icon={c.icon} text={c.text} href={c.href} />
          ))}
        </div>
      </header>

      <Section title="Summary">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{p.summary || ""}</p>
      </Section>

      <Section title="Experience">
        {(resume?.experience || []).map((x, i) => (
          <Item key={i} item={x} />
        ))}
      </Section>

      <Section title="Education">
        {(resume?.education || []).map((x, i) => (
          <Item key={i} item={x} />
        ))}
      </Section>

      <Section title="Skills">
        <div className="flex flex-wrap gap-2">
          {(resume?.skills || []).map((s) => (
            <span key={s} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-md text-sm">
              {s}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Projects">
        {(resume?.projects || []).map((x, i) => (
          <Item key={i} item={x} />
        ))}
      </Section>

      {hasCertifications(resume?.certifications || []) ? (
        <Section title="Certifications">
          <ul className="list-disc pl-5 text-gray-700 space-y-1">
            {(resume?.certifications || [])
              .filter((c) => c?.title?.trim() || c?.subtitle?.trim() || c?.year?.trim())
              .map((c, i) => (
                <li key={i}>
                  <span className="font-semibold">{c.title || "Certification"}</span>
                  {c.subtitle ? <span className="text-gray-600"> - {c.subtitle}</span> : null}
                  {c.year ? <span className="text-gray-500"> ({c.year})</span> : null}
                </li>
              ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}

