"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Check, ClipboardCheck, Copy, FileText, FileUp, ImagePlus, Lightbulb, MessageSquareText, Sparkles, Target, Upload, WandSparkles, X } from "lucide-react";
import { CvDraft, cvTemplates } from "@/lib/cv";

type Props = { draft: CvDraft; onDraftChange: (draft: CvDraft) => void; onTemplateChange: (id: string) => void };
type ToolTab = "reference" | "import" | "match" | "ats" | "letter" | "interview";
const tabs: { id: ToolTab; label: string; icon: typeof Sparkles }[] = [
  { id: "reference", label: "Design reference", icon: ImagePlus },
  { id: "import", label: "Import CV", icon: FileUp },
  { id: "match", label: "Job match", icon: Target },
  { id: "ats", label: "ATS review", icon: ClipboardCheck },
  { id: "letter", label: "Cover letter", icon: FileText },
  { id: "interview", label: "Interview prep", icon: MessageSquareText },
];
const stopWords = new Set("the and for with from that this your you our are was were will have has had not but all any can job role work team ability skills experience knowledge strong good using use used their they them about into across within including required preferred".split(" "));
const keywords = (text: string) => [...new Set((text.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g) ?? []).filter((word) => !stopWords.has(word) && !/^\d+$/.test(word)))];
const textOf = (draft: CvDraft) => [draft.fullName,draft.role,draft.email,draft.location,draft.phone,draft.summary,draft.skills,...draft.experiences.flatMap((x)=>[x.role,x.company,x.highlights]),...draft.educations.flatMap((x)=>[x.qualification,x.school,x.details]),...draft.projects.flatMap((x)=>[x.name,x.description]),...draft.certifications.map((x)=>x.name)].join(" ");
const saveText = (filename: string, value: string) => { const url = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" })); const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); };

function mapImportedText(raw: string, current: CvDraft): CvDraft {
  const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const email = raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? current.email;
  const phone = raw.match(/(?:\+?\d[\d ()-]{7,}\d)/)?.[0] ?? current.phone;
  const headings: Record<string, RegExp> = {
    profile: /^(profile|summary|objective|professional summary)$/i,
    experience: /^(experience|work experience|employment|professional experience)$/i,
    education: /^(education|academic background|qualifications)$/i,
    skills: /^(skills|technical skills|core competencies|expertise)$/i,
    projects: /^(projects|selected projects|portfolio)$/i,
    certifications: /^(certifications|certificates|professional development)$/i,
    languages: /^(languages|language skills)$/i,
  };
  const allHeadings = Object.values(headings);
  const section = (key: keyof typeof headings) => {
    const index = lines.findIndex((line) => headings[key].test(line.replace(/[:：]$/, "")));
    if (index < 0) return [];
    const result: string[] = [];
    for (const line of lines.slice(index + 1)) {
      if (allHeadings.some((pattern) => pattern.test(line.replace(/[:：]$/, "")))) break;
      result.push(line.replace(/^[•●▪*-]\s*/, ""));
    }
    return result;
  };
  const isHeading = (line: string) => allHeadings.some((pattern) => pattern.test(line.replace(/[:：]$/, "")));
  const name = lines.find((line) => line.length < 65 && !isHeading(line) && !line.includes("@") && !/^https?:/i.test(line) && !/\d{4}/.test(line)) ?? current.fullName;
  const headingIndex = lines.findIndex((line) => headings.profile.test(line.replace(/[:：]$/, "")));
  const summaryLines = headingIndex >= 0 ? section("profile").slice(0, 5) : lines.filter((line) => line !== name && !line.includes("@")).slice(1, 4);
  const skillLines = section("skills");
  const importedSkills = skillLines.flatMap((line) => line.split(/[,;|•]/)).map((x) => x.trim()).filter(Boolean).slice(0, 35).join(", ");
  const experienceLines = section("experience");
  const datePattern = /(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:present|current|(?:19|20)\d{2})/i;
  const importedExperiences = experienceLines.length ? [{
    id: crypto.randomUUID(),
    role: experienceLines[0].slice(0, 100),
    company: experienceLines[1] && !datePattern.test(experienceLines[1]) ? experienceLines[1].slice(0, 100) : "",
    location: "",
    dates: experienceLines.find((line) => datePattern.test(line)) ?? "",
    highlights: experienceLines.slice(2).join("\n").slice(0, 5000),
  }] : [];
  const educationLines = section("education");
  const importedEducations = educationLines.length ? [{
    id: crypto.randomUUID(),
    qualification: educationLines[0].slice(0, 150),
    school: educationLines[1] && !datePattern.test(educationLines[1]) ? educationLines[1].slice(0, 150) : "",
    dates: educationLines.find((line) => datePattern.test(line)) ?? "",
    details: educationLines.slice(2).join(" ").slice(0, 2000),
  }] : [];
  const projectLines = section("projects");
  const importedProjects = projectLines.length ? [{
    id: crypto.randomUUID(), name: projectLines[0].slice(0, 120), link: projectLines.find((line) => /^https?:\/\//i.test(line)) ?? "",
    description: projectLines.filter((line) => !/^https?:\/\//i.test(line)).slice(1).join(" ").slice(0, 2000),
  }] : [];
  const certificationLines = section("certifications");
  const importedCertifications = certificationLines.map((line) => ({ id: crypto.randomUUID(), name: line.slice(0, 150), issuer: "", date: "" })).slice(0, 15);
  const role = lines.find((line) => line !== name && line.length < 90 && !isHeading(line) && !line.includes("@") && !/[+]?\d[\d ()-]{7,}\d/.test(line) && !/\d{4}/.test(line)) ?? current.role;
  return {
    ...current,
    fullName: current.fullName || name,
    role: current.role || role,
    email: current.email || email,
    phone: current.phone || phone,
    summary: current.summary || summaryLines.join(" ").slice(0, 1200),
    skills: current.skills || importedSkills,
    experiences: current.experiences.length ? current.experiences : importedExperiences,
    educations: current.educations.length ? current.educations : importedEducations,
    projects: current.projects.length ? current.projects : importedProjects,
    certifications: current.certifications.length ? current.certifications : importedCertifications,
    extraSections: current.extraSections.includes("Imported CV notes") ? current.extraSections : [...current.extraSections, "Imported CV notes"],
    extraContent: { ...current.extraContent, "Imported CV notes": raw.slice(0, 12000) },
  };
}

function readinessChecks(draft: CvDraft) {
  const all = textOf(draft);
  return [
    ["Contact details", Boolean(draft.fullName && draft.email && (draft.phone || draft.location)), "Add your name, professional email and one more contact detail."],
    ["Professional summary", draft.summary.trim().length >= 60, "Write a focused 2–4 sentence profile."],
    ["Relevant experience", draft.experiences.some((x) => x.role && x.company && x.highlights.trim().length > 30), "Add role, organisation and evidence of your contribution."],
    ["Evidence and outcomes", draft.experiences.some((x) => /\d|%|users|customers|revenue|hours|days|projects/i.test(x.highlights)), "Add truthful scale, outcomes or measurable results where possible."],
    ["Education", draft.educations.some((x) => x.qualification && x.school), "Include your qualification and institution."],
    ["Relevant skills", keywords(draft.skills).length >= 4, "List at least four specific skills relevant to your target role."],
    ["Projects or credentials", draft.projects.some((x) => x.name && x.description) || draft.certifications.some((x) => x.name), "Add a project, certification or portfolio evidence."],
    ["Readable length", all.length >= 350 && all.length <= 12000, "Add enough relevant detail without overwhelming the reader."],
  ] as const;
}

export function CareerStudio({ draft, onDraftChange, onTemplateChange }: Props) {
  const [tab, setTab] = useState<ToolTab>("reference");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [referenceName, setReferenceName] = useState("");
  const [referenceSuggestion, setReferenceSuggestion] = useState("essential");
  const [referenceNote, setReferenceNote] = useState("");
  const [importText, setImportText] = useState("");
  const [importName, setImportName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [jobTitle, setJobTitle] = useState(draft.role);
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [letter, setLetter] = useState("");
  const [copied, setCopied] = useState(false);
  const referenceInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const cvText = useMemo(() => textOf(draft), [draft]);
  const match = useMemo(() => {
    const required = keywords(jobDescription).slice(0, 45);
    const haystack = cvText.toLowerCase();
    const matched = required.filter((word) => haystack.includes(word));
    const missing = required.filter((word) => !haystack.includes(word));
    return { score: required.length ? Math.round(matched.length / required.length * 100) : 0, matched, missing, total: required.length };
  }, [cvText, jobDescription]);
  const checks = useMemo(() => readinessChecks(draft), [draft]);
  const atsScore = Math.round(checks.filter((item) => item[1]).length / checks.length * 100);
  const suggestedQuestions = useMemo(() => {
    const role = jobTitle.trim() || draft.role || "this role";
    const terms = keywords(jobDescription).filter((word) => !keywords(draft.skills).includes(word)).slice(0, 4);
    const experience = draft.experiences.find((item) => item.role || item.highlights);
    const project = draft.projects.find((item) => item.name);
    return [
      { q: `Walk me through your background and why you are interested in the ${role} position.`, tip: "Connect your strongest experience, relevant skills and motivation to the employer's needs." },
      { q: `Which achievement best demonstrates that you can succeed as a ${role}?`, tip: "Use the STAR structure: situation, task, action and result. Be specific about your contribution." },
      { q: `Tell me about a difficult problem you solved using your professional skills.`, tip: "Explain how you investigated the problem, considered options and measured the outcome." },
      { q: terms.length ? `How would you apply ${terms.join(", ")} in this position?` : "How do you keep your professional skills current?", tip: "Be honest about what you have used, what you are learning and how you would close any gaps." },
      { q: experience ? `What was your biggest contribution at ${experience.company || experience.role}, and what would you improve?` : "Describe a project you are proud of and the decisions you made.", tip: "Own your decisions. Explain trade-offs and lessons, not just the final result." },
      { q: project ? `Can you explain how you approached ${project.name} and what you learned?` : "How do you prioritise when several tasks compete for your attention?", tip: "Show your process, communication and judgement." },
      { q: "What would you focus on during your first 30 days in this role?", tip: "Mention learning the product, understanding expectations, meeting stakeholders and agreeing on priorities." },
      { q: "What questions would you like to ask us?", tip: "Ask about success measures, team collaboration, current challenges and development opportunities." },
    ];
  }, [jobTitle, draft.role, draft.experiences, draft.projects, draft.skills, jobDescription]);

  async function handleReference(file?: File) {
    if (!file) return;
    setMessage("");
    if (!file.type.startsWith("image/")) { setMessage("Choose a JPG, PNG or WebP screenshot of a CV design."); return; }
    if (file.size > 8 * 1024 * 1024) { setMessage("Reference image must be smaller than 8 MB."); return; }
    const url = URL.createObjectURL(file);
    setReferenceUrl((old) => { if (old) URL.revokeObjectURL(old); return url; });
    setReferenceName(file.name);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 80; canvas.height = 100;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(image, 0, 0, 80, 100);
      const pixels = ctx.getImageData(0, 0, 80, 100).data;
      let topDark = 0, leftDark = 0, centerDark = 0;
      for (let y = 0; y < 100; y += 2) for (let x = 0; x < 80; x += 2) {
        const i = (y * 80 + x) * 4;
        const lum = (pixels[i] * .299 + pixels[i + 1] * .587 + pixels[i + 2] * .114);
        if (lum < 115) {
          if (y < 19) topDark++;
          if (x < 23 && y > 18) leftDark++;
          if (x >= 23 && y > 18) centerDark++;
        }
      }
      const suggestion = topDark > 115 ? "cobalt" : leftDark > centerDark * .42 ? "quantum" : "essential";
      setReferenceSuggestion(suggestion);
      setReferenceNote(suggestion === "cobalt" ? "The reference has a strong dark header. Try a banner design." : suggestion === "quantum" ? "The reference appears to use a left information rail. Try a split-column design." : "The reference looks mostly like a clean single-column page. Try an ATS-friendly design.");
    };
    image.src = url;
  }

  async function handleImport(file?: File) {
    if (!file) return;
    setBusy(true); setMessage("");
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/import", { method: "POST", body: form });
      const data = await response.json() as { text?: string; error?: string; fileName?: string };
      if (!response.ok || !data.text) throw new Error(data.error || "Could not read this file.");
      setImportText(data.text); setImportName(data.fileName || file.name);
      setMessage("Document extracted. Review the text, then apply it to your CV.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Import failed."); }
    finally { setBusy(false); }
  }

  function generateLetter() {
    const role = jobTitle.trim() || draft.role || "[Job title]";
    const employer = company.trim() || "[Company name]";
    const skills = draft.skills.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 4);
    const experience = draft.experiences.find((x) => x.role || x.highlights);
    const project = draft.projects.find((x) => x.name);
    const vacancyNeeds = keywords(jobDescription).filter((word) => cvText.toLowerCase().includes(word)).slice(0, 5);
    const body = [
      "Dear Hiring Manager,",
      "",
      `I am writing to apply for the ${role} position at ${employer}. I am interested in the opportunity to contribute my skills and continue growing in a team focused on meaningful results.`,
      "",
      draft.summary || `My background includes ${skills.slice(0, 3).join(", ") || "relevant professional skills"} and a commitment to delivering thoughtful, reliable work.`,
      "",
      experience ? `In my experience as ${experience.role || "a team member"} at ${experience.company || "my previous organisation"}, ${experience.highlights.split("\n").filter(Boolean)[0] || "I developed practical experience relevant to this opportunity"}.` : project ? `One project that demonstrates my approach is ${project.name}: ${project.description}` : "I am keen to bring my practical abilities, curiosity and willingness to learn to this role.",
      "",
      vacancyNeeds.length ? `I was particularly interested to see the role's focus on ${vacancyNeeds.join(", ")}. These are areas I can connect to my existing experience and continue developing.` : "I would welcome the opportunity to discuss how my experience and strengths align with your team's needs.",
      "",
      "Thank you for considering my application. I look forward to the possibility of discussing the role with you.",
      "",
      "Kind regards,",
      draft.fullName || "[Your name]",
      draft.email,
      draft.phone,
    ].filter((line, index, arr) => !(line === "" && arr[index - 1] === "")).join("\n");
    setLetter(body);
  }

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setMessage("Clipboard access is unavailable. Use the download option instead."); }
  }

  return (
    <section className="career-studio" id="career-studio">
      <div className="career-studio-heading">
        <div><span className="section-kicker">YOUR CAREER TOOLKIT</span><h2>CVForge Studio</h2><p>Turn one CV into a complete job-application workspace.</p></div>
        <span className="studio-free-pill"><Sparkles size={12}/> Free access</span>
      </div>
      <div className="studio-tabs" role="tablist" aria-label="CVForge career tools">
        {tabs.map((item) => { const Icon = item.icon; return <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? "studio-tab active" : "studio-tab"} onClick={() => { setTab(item.id); setMessage(""); }}><Icon size={14}/><span>{item.label}</span></button>; })}
      </div>

      {tab === "reference" && <div className="studio-panel">
        <div className="studio-panel-title"><div><h3>Start from a design you love</h3><p>Upload a screenshot. CVForge checks its visual structure locally and recommends an editable design from our library.</p></div><ImagePlus size={19}/></div>
        <input ref={referenceInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void handleReference(e.target.files?.[0])}/>
        {!referenceUrl ? <button className="studio-upload-zone" onClick={() => referenceInput.current?.click()}><Upload size={22}/><strong>Upload a CV design screenshot</strong><span>PNG, JPG or WebP · up to 8 MB</span></button> : <div className="reference-result"><img src={referenceUrl} alt="Uploaded CV design reference"/><div><span className="section-kicker">REFERENCE ANALYSIS</span><strong>{referenceName}</strong><p>{referenceNote}</p><label className="studio-field"><span>Choose the closest editable design</span><select value={referenceSuggestion} onChange={(e) => setReferenceSuggestion(e.target.value)}>{cvTemplates.map((t) => <option value={t.id} key={t.id}>{t.name} — {t.description}</option>)}</select></label><button className="studio-primary" onClick={() => onTemplateChange(referenceSuggestion)}>Use this design <ArrowRight size={14}/></button><button className="studio-text-button" onClick={() => referenceInput.current?.click()}>Choose another reference</button></div></div>}
        <p className="studio-disclaimer"><Lightbulb size={13}/> The reference stays in your browser. This is a visual layout recommendation, not an exact pixel-for-pixel copy or automatic OCR of the screenshot.</p>
      </div>}

      {tab === "import" && <div className="studio-panel">
        <div className="studio-panel-title"><div><h3>Bring your existing CV</h3><p>Extract text from PDF, Word or TXT, review it, then map the details into your current CV.</p></div><FileUp size={19}/></div>
        <input ref={importInput} type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" hidden onChange={(e) => void handleImport(e.target.files?.[0])}/>
        <button className="studio-upload-zone compact" disabled={busy} onClick={() => importInput.current?.click()}>{busy ? <span className="studio-spinner"/> : <Upload size={20}/>}<strong>{busy ? "Reading your document…" : "Choose PDF, DOCX or TXT"}</strong><span>Maximum 8 MB · Scanned image-only PDFs may not extract</span></button>
        {importText && <><div className="studio-import-meta"><strong>{importName}</strong><span>{importText.length.toLocaleString()} characters extracted</span></div><textarea className="studio-textarea import-preview" value={importText} onChange={(e) => setImportText(e.target.value)} aria-label="Review extracted CV text"/><div className="studio-actions"><button className="studio-primary" onClick={() => { onDraftChange(mapImportedText(importText, draft)); setMessage("Imported details have been added. Check each section and correct anything that was mapped imperfectly."); }}>Apply extracted details <ArrowRight size={14}/></button><button className="studio-secondary" onClick={() => saveText("cvforge-imported-text.txt", importText)}>Download extracted text</button></div></>}
      </div>}

      {tab === "match" && <div className="studio-panel">
        <div className="studio-panel-title"><div><h3>Match your CV to a vacancy</h3><p>Compare your CV against a job description and identify relevant terms that are not yet visible.</p></div><Target size={19}/></div>
        <label className="studio-field"><span>Target job title</span><input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Frontend Developer"/></label>
        <label className="studio-field"><span>Paste the full job description</span><textarea className="studio-textarea" rows={7} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the vacancy requirements, responsibilities and skills here…"/></label>
        {jobDescription.trim() && <div className="match-result"><div className="match-score"><strong>{match.score}%</strong><span>keyword coverage</span></div><div className="match-detail"><strong>{match.matched.length} of {match.total} detected terms appear in your CV</strong><p>This is a simple keyword comparison, not an employer ATS score or a prediction of hiring success.</p></div><div className="match-columns"><div><h4><Check size={13}/> Found in your CV</h4><div className="keyword-chips">{match.matched.slice(0,24).map((word)=><span className="keyword-good" key={word}>{word}</span>)}</div></div><div><h4><AlertCircle size={13}/> Not found yet</h4><div className="keyword-chips">{match.missing.slice(0,24).map((word)=><span className="keyword-missing" key={word}>{word}</span>)}</div></div></div><p className="studio-disclaimer"><Lightbulb size={13}/> Only add missing terms when they genuinely describe your skills or experience. Never keyword-stuff or claim abilities you do not have.</p></div>}
      </div>}

      {tab === "ats" && <div className="studio-panel">
        <div className="studio-panel-title"><div><h3>ATS and CV quality review</h3><p>Check completeness, evidence and machine-readable CV basics before applying.</p></div><ClipboardCheck size={19}/></div>
        <div className="ats-score-row"><div className="ats-score"><strong>{atsScore}</strong><span>/100</span></div><div><strong>{checks.filter((x)=>x[1]).length} of {checks.length} checks passed</strong><p>Improve the items below to strengthen your document.</p></div></div>
        <div className="ats-check-list">{checks.map(([label, ok, tip])=><div className="ats-check" key={label}><span className={ok ? "ats-check-icon good" : "ats-check-icon"}>{ok ? <Check size={13}/> : <AlertCircle size={13}/>}</span><div><strong>{label}</strong>{!ok && <p>{tip}</p>}</div><span className={ok ? "ats-status good" : "ats-status"}>{ok ? "Ready" : "Needs work"}</span></div>)}</div>
        <div className="ats-guidance"><strong>ATS-safe design tips</strong><ul><li>Use a simple single-column template for conservative parsing.</li><li>Keep section headings conventional: Experience, Education, Skills.</li><li>Avoid putting essential contact details only in images or graphics.</li><li>Use selectable text and check the exported PDF before submitting.</li></ul></div>
        <p className="studio-disclaimer"><Lightbulb size={13}/> No tool can guarantee an ATS result. Different employers use different systems and parsing rules.</p>
      </div>}

      {tab === "letter" && <div className="studio-panel">
        <div className="studio-panel-title"><div><h3>Write a matching cover letter</h3><p>Generate an editable first draft from your CV and the vacancy details. Personalise it before sending.</p></div><FileText size={19}/></div>
        <div className="studio-two-fields"><label className="studio-field"><span>Job title</span><input value={jobTitle} onChange={(e)=>setJobTitle(e.target.value)} placeholder="Role you are applying for"/></label><label className="studio-field"><span>Company</span><input value={company} onChange={(e)=>setCompany(e.target.value)} placeholder="Company name"/></label></div>
        <label className="studio-field"><span>Job description (optional)</span><textarea className="studio-textarea" rows={4} value={jobDescription} onChange={(e)=>setJobDescription(e.target.value)} placeholder="Paste the vacancy to tailor the letter…"/></label>
        <button className="studio-primary" onClick={generateLetter}><WandSparkles size={14}/> Generate cover letter</button>
        {letter && <><label className="studio-field letter-output"><span>Your editable cover letter</span><textarea className="studio-textarea letter-text" rows={15} value={letter} onChange={(e)=>setLetter(e.target.value)}/></label><div className="studio-actions"><button className="studio-secondary" onClick={()=>void copy(letter)}><Copy size={13}/>{copied ? "Copied" : "Copy letter"}</button><button className="studio-primary" onClick={()=>saveText("cover-letter.txt",letter)}>Download letter</button></div></>}
      </div>}

      {tab === "interview" && <div className="studio-panel">
        <div className="studio-panel-title"><div><h3>Prepare for the interview</h3><p>Practice role-specific questions using your CV and the job description.</p></div><MessageSquareText size={19}/></div>
        <div className="studio-two-fields"><label className="studio-field"><span>Target role</span><input value={jobTitle} onChange={(e)=>setJobTitle(e.target.value)} placeholder="e.g. Product Designer"/></label><label className="studio-field"><span>Company (optional)</span><input value={company} onChange={(e)=>setCompany(e.target.value)} placeholder="Company name"/></label></div>
        <label className="studio-field"><span>Paste the vacancy for more tailored practice</span><textarea className="studio-textarea" rows={4} value={jobDescription} onChange={(e)=>setJobDescription(e.target.value)} placeholder="Paste the job description…"/></label>
        <div className="interview-list">{suggestedQuestions.map((item,index)=><details className="interview-question" key={item.q}><summary><span>{String(index+1).padStart(2,"0")}</span><strong>{item.q}</strong><ArrowRight size={14}/></summary><p><strong>Preparation tip:</strong> {item.tip}</p></details>)}</div>
        <button className="studio-secondary" onClick={()=>saveText("interview-practice.txt",suggestedQuestions.map((q,i)=>`${i+1}. ${q.q}\nPreparation: ${q.tip}`).join("\n\n"))}>Download practice questions</button>
      </div>}

      {message && <div className="studio-message" role="status"><span>{message}</span><button onClick={()=>setMessage("")} aria-label="Dismiss message"><X size={14}/></button></div>}
    </section>
  );
}
