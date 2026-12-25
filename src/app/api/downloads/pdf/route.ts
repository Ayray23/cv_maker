import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cvTemplates } from "@/lib/cv";

export const runtime = "nodejs";
export const maxDuration = 60;

// Temporary launch mode: every signed-in user can export every design for free.
// This route deliberately does not depend on Paystack, service-role credentials,
// download counters, or payment entitlements. Row ownership is checked with RLS.
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Cloud accounts are not configured." }, { status: 503 });
  const body = await request.json().catch(() => null) as { resumeId?: unknown } | null;
  if (!body || typeof body.resumeId !== "string") return NextResponse.json({ error: "A saved CV is required." }, { status: 400 });

  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to download your CV." }, { status: 401 });

  const { data: resume, error } = await session.from("resumes")
    .select("id,title,selected_template_id")
    .eq("id", body.resumeId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (error || !resume) return NextResponse.json({ error: "CV not found. Save your changes and try again." }, { status: 404 });

  const template = cvTemplates.find((item) => item.id === resume.selected_template_id);
  if (!template) return NextResponse.json({ error: "This CV design is not available. Choose another design." }, { status: 400 });

  try {
    const chromiumPackage = await import("@sparticuz/chromium");
    const puppeteer = await import("puppeteer-core");
    const chromium = chromiumPackage.default;
    const localChrome = process.env.CHROME_EXECUTABLE_PATH;
    const executablePath = localChrome || await chromium.executablePath();
    const browser = await puppeteer.default.launch({
      args: localChrome ? ["--no-sandbox", "--disable-setuid-sandbox"] : chromium.args,
      executablePath,
      headless: true,
    });
    try {
      const page = await browser.newPage();
      const baseUrl = process.env.APP_BASE_URL || new URL(request.url).origin;
      const cookieStore = await cookies();
      await page.setCookie(...cookieStore.getAll().map(({ name, value }) => ({ name, value, url: baseUrl })));
      await page.goto(`${baseUrl}/print/${encodeURIComponent(resume.id)}`, { waitUntil: "networkidle0", timeout: 30000 });
      await page.emulateMediaType("print");
      const pdf = await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } });
      if (pdf.byteLength < 1500) throw new Error("PDF rendering returned an empty document.");
      const filename = (resume.title || "CV").replace(/[^a-z0-9_-]+/gi, "-").replace(/^-|-$/g, "").slice(0, 80) || "CV";
      return new NextResponse(new Uint8Array(pdf), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}.pdf"`,
          "Cache-Control": "private, no-store",
        },
      });
    } finally {
      await browser.close();
    }
  } catch (error) {
    console.error("CV PDF export failed", error);
    return NextResponse.json({ error: "PDF export could not start. Please try again in a moment." }, { status: 503 });
  }
}
