"use client";

import { Check, Sparkles } from "lucide-react";

export function PricingSection() {
  return (
    <section className="pricing-section" id="pricing" aria-labelledby="pricing-title">
      <div className="pricing-heading">
        <span className="section-kicker">OPEN ACCESS WHILE WE BUILD</span>
        <h2 id="pricing-title">Every design. Every download. Free for now.</h2>
        <p>Explore the full CVForge design library, edit without limits, and export your CV as often as you need. No card details or payment setup.</p>
      </div>
      <div className="pricing-grid">
        <article className="pricing-card premium">
          <div className="pricing-card-top">
            <span className="pricing-plan premium-plan"><Sparkles size={12} /> CVFORGE FREE ACCESS</span>
            <h3>Everything unlocked</h3>
            <p>Build a CV that reflects your work, not a colour preset.</p>
            <div className="pricing-amount"><strong>₦0</strong><span>for now</span></div>
          </div>
          <ul className="pricing-features">
            <li><Check size={15} /> Every available CV layout</li>
            <li><Check size={15} /> Unlimited CV drafts and editing</li>
            <li><Check size={15} /> Live preview while you edit</li>
            <li><Check size={15} /> Unlimited PDF downloads</li>
            <li><Check size={15} /> No Paystack or card required</li>
          </ul>
          <a className="pricing-cta primary" href="#templates">Explore all CV designs</a>
        </article>
      </div>
      <p className="pricing-footnote">Free access is active while CVForge is being developed. We will communicate any future pricing changes clearly before they take effect.</p>
    </section>
  );
}
