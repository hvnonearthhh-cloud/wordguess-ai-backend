import "dotenv/config";
import express from "express";
import OpenAI from "openai";

const app = express();
const port = Number(process.env.PORT || 8787);
const model = process.env.OPENAI_MODEL || "gpt-5-mini";
const apiKey = process.env.OPENAI_API_KEY || "";

if (!apiKey) {
  throw new Error("Missing OPENAI_API_KEY in environment.");
}

const client = new OpenAI({ apiKey });

app.use(express.json({ limit: "64kb" }));

function normalizeWord(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ");
}

function clampScore(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return 0;
  }
  return Math.max(0, Math.min(99, Math.round(numeric)));
}

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    model,
  });
});

app.post("/score", async (req, res) => {
  const guess = normalizeWord(req.body?.guess);
  const target = normalizeWord(req.body?.target);

  if (!guess || !target) {
    return res.status(400).json({ error: "guess and target are required" });
  }

  if (guess === target) {
    return res.json({
      score: 99,
      source: "exact-backend",
    });
  }

  try {
    const response = await client.responses.create({
      model,
      reasoning: { effort: "low" },
      text: {
        format: {
          type: "json_object"
        }
      },
      instructions: [
        "You score how close a guessed single word is to a target single word for a Roblox word-guess game.",
        "Return only valid JSON with keys: score, confidence, reason.",
        "score must be an integer from 0 to 99.",
        "99 means extremely close but not exact.",
        "0 means unrelated.",
        "Reward synonyms, inflections, derivations, and same word-family matches.",
        "Examples of strong matches: shipment/shipping, shipper/shipment, automobile/car, harbor/port.",
        "Do not return 100."
      ].join(" "),
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Target word: ${target}\nGuess word: ${guess}\nReturn JSON only.`
            }
          ]
        }
      ]
    });

    const raw = response.output_text || "{}";
    const parsed = JSON.parse(raw);

    return res.json({
      score: clampScore(parsed.score),
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : null,
      reason: typeof parsed.reason === "string" ? parsed.reason : ""
    });
  } catch (error) {
    console.error("OpenAI scoring failed:", error);
    return res.status(502).json({
      error: "ai_scoring_failed"
    });
  }
});

app.listen(port, () => {
  console.log(`WordGuess AI backend listening on http://127.0.0.1:${port}`);
  console.log(`Using model: ${model}`);
});
