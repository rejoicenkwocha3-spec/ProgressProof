import { z } from "zod";

export const analysisSchema = z.object({
  summary: z.string().max(1200),
  image_quality: z.enum(["poor", "ok", "good"]),
  observations: z.array(z.object({
    activity_id: z.string(), observed_percent: z.number().min(0).max(100),
    confidence: z.enum(["low", "medium", "high"]), evidence: z.string().max(400),
  })).max(60),
  deviations: z.array(z.object({
    activity_id: z.string().nullable().optional(), severity: z.enum(["low", "medium", "high"]), description: z.string().max(500),
  })).max(20),
});
export type Analysis = z.infer<typeof analysisSchema>;

const responseSchema = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING" }, image_quality: { type: "STRING", enum: ["poor", "ok", "good"] },
    observations: { type: "ARRAY", items: { type: "OBJECT", properties: {
      activity_id: { type: "STRING" }, observed_percent: { type: "NUMBER" }, confidence: { type: "STRING", enum: ["low", "medium", "high"] }, evidence: { type: "STRING" } },
      required: ["activity_id", "observed_percent", "confidence", "evidence"] } },
    deviations: { type: "ARRAY", items: { type: "OBJECT", properties: {
      activity_id: { type: "STRING", nullable: true }, severity: { type: "STRING", enum: ["low", "medium", "high"] }, description: { type: "STRING" } },
      required: ["severity", "description"] } },
  },
  required: ["summary", "image_quality", "observations", "deviations"],
};

export class AiError extends Error { constructor(message: string, public status = 502) { super(message); } }

export type Candidate = { id: string; name: string; zone: string | null; trade: string | null; planned_start: string; planned_end: string; percent_complete: number };

export async function analyseCapture(opts: { imageBase64: string; mimeType: string; projectName: string; projectType: string; zone: string | null; capturedOn: string; note: string | null; activities: Candidate[] }): Promise<{ analysis: Analysis; model: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AiError("AI analysis isn't configured on this deployment (GEMINI_API_KEY is missing).", 503);
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const list = opts.activities.map((a) => `- id=${a.id} | ${a.name} | zone=${a.zone ?? "n/a"} | trade=${a.trade ?? "n/a"} | planned ${a.planned_start}..${a.planned_end} | recorded ${a.percent_complete}%`).join("\n");
  const prompt = `You are a construction progress inspector. Compare the attached site photo with the scheduled activities below and report what is visibly installed.

Project: ${opts.projectName} (${opts.projectType}). Capture date: ${opts.capturedOn}. Zone: ${opts.zone ?? "not specified"}.${opts.note ? ` Note from the uploader: ${opts.note}` : ""}

Scheduled activities you may report on (use the exact id):
${list}

Rules:
- Only report an activity if its work is plausibly visible in this image. Skip activities you cannot assess.
- observed_percent is the share of that activity's scope you can see completed in this image (0-100). Be conservative.
- confidence must reflect how clearly the image shows the work. Use "low" when unsure.
- Report a deviation only for something clearly wrong, missing or out of sequence; do not invent problems.
- If the image is not a construction site, or is too dark/blurry, set image_quality to "poor" and return no observations.
- Never invent ids. Keep text concise and factual.`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }, { inline_data: { mime_type: opts.mimeType, data: opts.imageBase64 } }] }],
      generationConfig: { temperature: 0.1, responseMimeType: "application/json", responseSchema },
    }),
    signal: AbortSignal.timeout(55_000),
  }).catch((e) => { throw new AiError(e?.name === "TimeoutError" ? "The AI service timed out. Please try again." : "Couldn't reach the AI service."); });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("gemini error", res.status, detail.slice(0, 300));
    throw new AiError(res.status === 429 ? "The AI service is busy. Please try again in a minute." : "The AI service returned an error.", 502);
  }
  const json = await res.json().catch(() => null);
  const text: string | undefined = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new AiError("The AI service returned no result for this image.");
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new AiError("The AI result couldn't be read. Please retry."); }
  const v = analysisSchema.safeParse(parsed);
  if (!v.success) throw new AiError("The AI result didn't match the expected format. Please retry.");
  return { analysis: v.data, model };
}
