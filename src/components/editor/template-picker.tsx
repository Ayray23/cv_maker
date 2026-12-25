"use client";

import { useMemo, useState } from "react";
import { Check, Search, Sparkles } from "lucide-react";
import { CvTemplate } from "@/lib/cv";

type Props = { templates: CvTemplate[]; selectedId: string; onSelect: (id: string) => void };

export function TemplatePicker({ templates, selectedId, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(templates.map((template) => template.category)))], [templates]);
  const visibleTemplates = useMemo(() => templates.filter((template) => {
    const matchesCategory = category === "All" || template.category === category;
    const search = query.trim().toLowerCase();
    const matchesQuery = !search || [template.name, template.description, template.category].some((value) => value.toLowerCase().includes(search));
    return matchesCategory && matchesQuery;
  }), [templates, category, query]);

  return (
    <>
      <div className="section-heading">
        <div><span className="section-kicker">FIND YOUR FORMAT</span><h2>Start with a design you love</h2><p>Choose a complete layout reference. Your content stays intact when you switch designs.</p></div>
        <span className="count-pill">{templates.length} free designs</span>
      </div>
      <label className="template-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by style, profession or layout…" aria-label="Search CV designs" /></label>
      <div className="template-filters" role="group" aria-label="Filter designs by category">
        {categories.map((item) => <button type="button" key={item} className={category === item ? "template-filter active" : "template-filter"} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      <div className="template-grid" id="templates">
        {visibleTemplates.map((template) => <button key={template.id} type="button" className={selectedId === template.id ? "template-option chosen" : "template-option"} onClick={() => onSelect(template.id)} aria-pressed={selectedId === template.id}>
          <div className={`mini-resume ${template.style}`}><div className="mini-head"><span className="mini-photo" /><div><i /><i /><i /></div></div><div className="mini-body"><i /><i /><i /><i /><i /><i /><i /></div><span className="mini-layout-mark">{template.category}</span></div>
          <span className="template-caption"><span><strong>{template.name}</strong><small>{template.description}</small></span><span className="free-tag">FREE</span></span>
          {selectedId === template.id && <span className="selected-check"><Check size={12} /></span>}
        </button>)}
        {visibleTemplates.length === 0 && <div className="template-empty"><Sparkles size={18} /><strong>No matching designs</strong><span>Try another keyword or choose a different category.</span></div>}
      </div>
    </>
  );
}
