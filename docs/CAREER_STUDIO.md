# CVForge Career Studio

The Career Studio is embedded in the CV editor and is available without a Paystack entitlement.

## Included tools

1. **Design reference** — users can upload a CV screenshot (PNG/JPG/WebP). The browser analyses basic page structure locally and recommends one of CVForge's original editable layouts. The image is not uploaded to the server. This is a layout recommendation, not pixel-perfect reconstruction or OCR.
2. **CV import** — PDF, DOCX and TXT files up to 8 MB are accepted. DOCX text is extracted from the document XML; PDF extraction supports common text-showing operators and Flate-compressed text streams. Extracted content is previewed before applying. Mapping is deliberately conservative and users should review every section. Scanned/image-only PDFs need OCR and are not supported by this first version.
3. **Job match** — compares meaningful words in a pasted vacancy with the current CV and lists detected and missing terms. The percentage is keyword coverage only, not an ATS vendor score or a prediction of hiring.
4. **ATS review** — checks contact details, summary, experience, outcomes, education, skills, evidence and document length. It also gives practical formatting guidance. It does not claim universal ATS compatibility.
5. **Cover letter studio** — creates an editable cover-letter draft from the user's current CV, role, company and vacancy text. Users can edit, copy or download it as TXT.
6. **Interview preparation** — generates role- and vacancy-aware practice prompts with answer-planning tips. Users can download the practice set.

## Privacy and cost

- The design reference image is analysed in the browser and is not sent to an external service.
- Job matching, ATS checks, cover letter drafting and interview prompts are deterministic local logic; no paid AI API or Paystack is required.
- Imported files are sent to the app's own /api/import endpoint for text extraction and are not persisted by that endpoint. The extracted content only enters the CV draft after the user selects Apply.
- No CV content is transmitted to third-party AI providers by Career Studio.

## Known limits before launch QA

- PDF text extraction is best-effort and does not perform OCR or fully interpret every PDF font encoding/layout.
- CV-to-field mapping is heuristic. Users must verify name, title, experience, dates, education, skills and contact information before using the CV.
- The screenshot analyser recommends the closest existing CVForge template; it does not duplicate a proprietary third-party template or reconstruct every pixel.
- Keyword matching uses a simple token comparison and can miss synonyms, context, seniority and equivalent skills.
- Cover letters and interview prompts are starting points, not fully AI-written career advice.
- Browser clipboard and local file downloads depend on browser permissions.

## QA checklist

- Upload valid DOCX, text-based PDF and TXT files; confirm extraction and review text.
- Upload a scanned PDF; confirm a clear unsupported/OCR message.
- Upload image reference and check a layout recommendation appears without sending the image to the server.
- Apply imported content to a populated CV and verify existing non-empty fields are not overwritten.
- Test job descriptions with no text, short text, repeated terms and a vacancy with clear required skills.
- Check ATS score responds to missing and completed sections.
- Generate, edit, copy and download cover letters.
- Generate interview questions with and without a job description.
- Test all six tabs on mobile and desktop.
- Confirm edits autosave, all 36 templates remain selectable and PDF export remains free.
