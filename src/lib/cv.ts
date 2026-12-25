export type CvTemplate = {
  id: string;
  name: string;
  style: string;
  special: boolean;
  description: string;
  category: "ATS" | "Modern" | "Creative" | "Technical" | "Academic" | "Executive" | "Corporate" | "Healthcare" | "Graduate" | "European";
};

export type CvDraft = {
  fullName: string;
  role: string;
  email: string;
  location: string;
  phone: string;
  summary: string;
  experiences: ExperienceItem[];
  skills: string;
  educations: EducationItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  extraSections: string[];
  extraContent: Record<string, string>;
};

export type ExperienceItem = { id: string; role: string; company: string; location: string; dates: string; highlights: string };
export type EducationItem = { id: string; qualification: string; school: string; dates: string; details: string };
export type ProjectItem = { id: string; name: string; link: string; description: string };
export type CertificationItem = { id: string; name: string; issuer: string; date: string };
export type LanguageItem = { id: string; name: string; proficiency: string };

export type CvDocument = {
  id: string;
  title: string;
  templateId: string;
  draft: CvDraft;
  updatedAt: string;
};

export const cvTemplates: CvTemplate[] = [
  { id: "essential", name: "Essential", style: "template-essential", special: false, description: "Minimal single-column", category: "ATS" },
  { id: "editorial", name: "Editorial", style: "template-editorial", special: false, description: "Editorial typography and whitespace", category: "Modern" },
  { id: "monogram", name: "Monogram", style: "template-monogram", special: false, description: "Centered personal identity", category: "Creative" },
  { id: "atelier", name: "Atelier", style: "template-atelier", special: false, description: "Asymmetric editorial rail", category: "Creative" },
  { id: "classic", name: "Classic", style: "template-classic", special: false, description: "Traditional chronological CV", category: "ATS" },
  { id: "tech", name: "Tech", style: "template-tech", special: false, description: "Skills-led technical profile", category: "Technical" },
  { id: "graduate", name: "Graduate", style: "template-graduate", special: false, description: "Education-first early career", category: "Graduate" },
  { id: "modern", name: "Modern", style: "template-modern", special: false, description: "Contemporary split header", category: "Modern" },
  { id: "executive", name: "Executive", style: "template-executive", special: false, description: "Leadership impact and metrics", category: "Executive" },
  { id: "creative", name: "Creative", style: "template-creative", special: false, description: "Expressive portfolio layout", category: "Creative" },
  { id: "timeline", name: "Timeline", style: "template-timeline", special: false, description: "Career progression timeline", category: "Modern" },
  { id: "compact", name: "Compact", style: "template-compact", special: false, description: "Dense, space-efficient layout", category: "ATS" },
  { id: "nordic", name: "Nordic", style: "template-nordic", special: false, description: "Quiet Scandinavian minimalism", category: "ATS" },
  { id: "cobalt", name: "Cobalt", style: "template-cobalt", special: false, description: "Bold banner and clear hierarchy", category: "Corporate" },
  { id: "orbit", name: "Orbit", style: "template-orbit", special: false, description: "Framed executive profile", category: "Executive" },
  { id: "quantum", name: "Quantum", style: "template-quantum", special: false, description: "Technical sidebar and stack focus", category: "Technical" },
  { id: "aurora", name: "Aurora", style: "template-aurora", special: false, description: "Creative split-column portfolio", category: "Creative" },
  { id: "onyx", name: "Onyx", style: "template-onyx", special: false, description: "Dark editorial sidebar", category: "Creative" },
  { id: "meridian", name: "Meridian", style: "template-meridian", special: false, description: "Balanced two-column profile", category: "Modern" },
  { id: "vanguard", name: "Vanguard", style: "template-vanguard", special: false, description: "Product and project leadership", category: "Corporate" },
  { id: "summit", name: "Summit", style: "template-summit", special: false, description: "Right-rail modern composition", category: "Modern" },
  { id: "stack", name: "Stack", style: "template-stack", special: false, description: "Developer-first skills architecture", category: "Technical" },
  { id: "dev-terminal", name: "Dev Terminal", style: "template-dev-terminal", special: false, description: "Monospace developer identity", category: "Technical" },
  { id: "oxford", name: "Oxford", style: "template-oxford", special: false, description: "Serif academic and legal format", category: "Academic" },
  { id: "heritage", name: "Heritage", style: "template-heritage", special: false, description: "Classic warm-toned structure", category: "Corporate" },
  { id: "europa", name: "Europa", style: "template-europa", special: false, description: "Structured international CV", category: "European" },
  { id: "london", name: "London", style: "template-london", special: false, description: "British-style two-page CV", category: "European" },
  { id: "clinical", name: "Clinical", style: "template-clinical", special: false, description: "Credentials and clinical expertise", category: "Healthcare" },
  { id: "ledger", name: "Ledger", style: "template-ledger", special: false, description: "Finance and accounting focus", category: "Corporate" },
  { id: "strategy", name: "Strategy", style: "template-strategy", special: false, description: "Consulting and quantified impact", category: "Executive" },
  { id: "product", name: "Product", style: "template-product", special: false, description: "Product management outcomes", category: "Corporate" },
  { id: "career-change", name: "Career Change", style: "template-career-change", special: false, description: "Transferable skills first", category: "Modern" },
  { id: "academic", name: "Academic", style: "template-academic", special: false, description: "Research, teaching and publications", category: "Academic" },
  { id: "portfolio", name: "Portfolio", style: "template-portfolio", special: false, description: "Project showcase for creatives", category: "Creative" },
  { id: "photo-profile", name: "Photo Profile", style: "template-photo-profile", special: false, description: "Optional photo-friendly profile", category: "Modern" },
  { id: "split-rail", name: "Split Rail", style: "template-split-rail", special: false, description: "Strong sidebar and main content", category: "Modern" },
];

export const initialCvDraft: CvDraft = {
  fullName: "",
  role: "",
  email: "",
  location: "",
  phone: "",
  summary: "",
  experiences: [],
  skills: "",
  educations: [],
  projects: [],
  certifications: [],
  languages: [],
  extraSections: [],
  extraContent: {},
};

export function normalizeCvDraft(value: unknown): CvDraft {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const source = raw as Partial<CvDraft>;
  const legacyExperience = typeof raw.experience === "string" ? raw.experience : "";
  const legacyEducation = typeof raw.education === "string" ? raw.education : "";
  return {
    ...initialCvDraft,
    ...source,
    experiences: Array.isArray(source.experiences) ? source.experiences : legacyExperience.trim() || raw.experienceRole || raw.experienceCompany ? [{ id: "00000000-0000-4000-8000-000000000001", role: typeof raw.experienceRole === "string" ? raw.experienceRole : "", company: typeof raw.experienceCompany === "string" ? raw.experienceCompany : "", location: "", dates: typeof raw.experienceDates === "string" ? raw.experienceDates : "", highlights: legacyExperience }] : [],
    educations: Array.isArray(source.educations) ? source.educations : legacyEducation.trim() || raw.school ? [{ id: "00000000-0000-4000-8000-000000000002", qualification: legacyEducation, school: typeof raw.school === "string" ? raw.school : "", dates: typeof raw.educationDates === "string" ? raw.educationDates : "", details: "" }] : [],
    projects: Array.isArray(source.projects) ? source.projects : [],
    certifications: Array.isArray(source.certifications) ? source.certifications : [],
    languages: Array.isArray(source.languages) ? source.languages : [],
    extraSections: Array.isArray(source.extraSections) ? source.extraSections.filter((item): item is string => typeof item === "string") : [],
    extraContent: source.extraContent && typeof source.extraContent === "object" ? source.extraContent : {},
  };
}
