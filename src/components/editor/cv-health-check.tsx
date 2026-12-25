"use client";

import { useMemo } from "react";
import { AlertCircle, CheckCircle2, Lightbulb, ShieldCheck } from "lucide-react";
import { CvDraft } from "@/lib/cv";

export function CvHealthCheck({ draft }: { draft: CvDraft }) {
  const result = useMemo(() => {
    const checks = [
      { label: "Your name and target role are clear", ok: Boolean(draft.fullName.trim() && draft.role.trim()), tip: "Add your full name and the role you want recruiters to associate with you." },
      { label: "Contact details are complete", ok: Boolean(draft.email.trim() && (draft.phone.trim() || draft.location.trim())), tip: "Add a professional email and at least one other contact detail." },
      { label: "Professional summary tells your story", ok: draft.summary.trim().length >= 70, tip: "Write 2–4 focused sentences about your strengths, experience and target role." },
      { label: "Experience includes useful detail", ok: draft.experiences.some((item) => item.role.trim() && item.company.trim() && item.highlights.trim().length >= 45), tip: "Describe what you did, the tools you used and the result. Avoid listing only job duties." },
      { label: "Achievements show evidence", ok: draft.experiences.some((item) => /\\d|%|₦|\\$|users|clients|hours|days|weeks|months/i.test(item.highlights)), tip: "Where truthful, add numbers: users supported, time saved, revenue, projects shipped or error reduction." },
      { label: "Education is included", ok: draft.educations.some((item) => item.qualification.trim() && item.school.trim()), tip: "Add your qualification, institution and dates. Include relevant coursework if you are early in your career." },
      { label: "Skills are specific and scannable", ok: draft.skills.split(",").filter((skill) => skill.trim().length > 1).length >= 4, tip: "List at least four relevant skills, separated by commas. Prioritise skills in the vacancy." },
      { label: "Projects or certifications add proof", ok: draft.projects.some((item) => item.name.trim() && item.description.trim()) || draft.certifications.some((item) => item.name.trim()), tip: "Add a project, portfolio link or relevant certification to demonstrate your abilities." },
    ];
    const score = Math.round(checks.filter((check) => check.ok).length / checks.length * 100);
    return { checks, score, remaining: checks.filter((check) => !check.ok) };
  }, [draft]);

  return (
    <section className="cv-health-card" aria-labelledby="cv-health-title">
      <div className="cv-health-head">
        <span className="cv-health-icon"><ShieldCheck size={17} /></span>
        <div><span className="section-kicker">CVFORGE COACH</span><h3 id="cv-health-title">CV readiness check</h3><p>A practical checklist for a clearer, stronger CV.</p></div>
        <strong className="cv-health-score">{result.score}<small>/100</small></strong>
      </div>
      <div className="cv-health-track" role="progressbar" aria-label="CV readiness checklist completion" aria-valuenow={result.score} aria-valuemin={0} aria-valuemax={100}><span style={{ width: result.score + "%" }} /></div>
      <div className="cv-health-list">
        {result.checks.map((check) => <div className="cv-health-item" key={check.label}>
          {check.ok ? <CheckCircle2 size={15} className="cv-health-ok" /> : <AlertCircle size={15} className="cv-health-missing" />}
          <div><strong>{check.label}</strong>{!check.ok && <p>{check.tip}</p>}</div>
        </div>)}
      </div>
      <p className="cv-health-note"><Lightbulb size={13} /> This is a writing and completeness checklist, not a guarantee of ATS compatibility or interview success. Never add achievements that are not true.</p>
    </section>
  );
}
