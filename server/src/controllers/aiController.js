import { GoogleGenerativeAI } from "@google/generative-ai";

const fallbackAnalysis = (resumeText, role) => {
  const text = (resumeText || "").toLowerCase();
  const roleWords = role
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const hitCount = roleWords.filter((w) => text.includes(w)).length;
  const base = Math.min(100, 55 + hitCount * 5 + Math.min(20, Math.floor((resumeText.length || 0) / 250)));
  return {
    atsScore: base,
    improvements: [
      "Add 3-5 quantified achievements using metrics (%, $, time saved).",
      "Increase role-specific keywords in summary and experience bullets.",
      "Use stronger action verbs and keep bullets concise.",
    ],
    suggestedChanges: [
      `Tailor the summary to highlight alignment with ${role}.`,
      "Prioritize recent and relevant experience first.",
      "Group technical skills by category (languages, frameworks, tools).",
    ],
    improvedSummary: `Results-driven professional targeting ${role} roles with hands-on experience delivering measurable business impact through scalable, high-quality execution.`,
    source: "fallback",
  };
};

export const analyzeResume = async (req, res) => {
  const { resumeText, role } = req.body;
  if (!resumeText || !role) {
    return res.status(400).json({
      success: false,
      message: "resumeText and role are required",
    });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "GEMINI_API_KEY is missing in server/.env",
      });
    }
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const prompt = `Analyze this resume for the role of ${role}.
Return strict JSON only with keys:
{
  "atsScore": number,
  "improvements": string[],
  "suggestedChanges": string[],
  "improvedSummary": string
}

Resume:
${resumeText}`;

    // Try requested model first, then available fallback model.
    const modelNames = ["gemini-1.5-flash", "gemini-2.0-flash"];
    let text = "";
    let modelUsed = "";
    let lastError = null;
    for (const modelName of modelNames) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        text = response.text();
        modelUsed = modelName;
        break;
      } catch (e) {
        lastError = e;
      }
    }

    if (!text) {
      console.error("Gemini Error:", lastError);
      const fallback = fallbackAnalysis(resumeText, role);
      return res.json({
        success: true,
        data: fallback,
        meta: {
          provider: "fallback",
          reason: "Gemini unavailable (invalid model or quota exceeded).",
        },
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    } catch {
      parsed = {
        atsScore: null,
        improvements: [text],
        suggestedChanges: [],
        improvedSummary: "",
      };
    }

    return res.json({ success: true, data: parsed, meta: { provider: "gemini", model: modelUsed } });
  } catch (error) {
    console.error("Gemini Error:", error);
    const fallback = fallbackAnalysis(resumeText, role);
    return res.json({
      success: true,
      data: fallback,
      meta: {
        provider: "fallback",
        reason: error.message,
      },
    });
  }
};
