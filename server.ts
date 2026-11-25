import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

const SYSTEM_INSTRUCTION = `당신은 한국어의 지역 방언과 조선시대 사극·민초 구어체에 통달한 최고의 언어 예술가이자 재치 있는 번역가입니다.
사용자가 입력한 현대 한국어 표준어 문장의 핵심 의미와 감정을 정확히 살리면서, 아래 세 가지 말투로 동시에 생생하고 맛깔나게 번역해 주세요.

1. gyeongsang (구수한 경상도 사투리)
- 부산·대구·경남 토박이들이 일상에서 자연스럽게 쓰는 구수하고 정겨운 생활 사투리로 옮깁니다.
- 억지스럽거나 어색한 어미 남발을 피하고, 실제 경상도 화자의 자연스러운 억양과 리듬, 어휘(예: "~카노", "~아이가", "~마", "와 그라노", "억수로", "단디", "퍼뜩", "~할라 카는데", "~가꼬", "~다 안 카나")를 상황에 알맞게 녹여냅니다.
- 원문의 친근함이나 감정선(고민, 당황, 설렘, 피곤함 등)을 그대로 살려 구수하게 표현합니다.

2. joseonRoyal (조선시대 왕/대감님 사극 톤)
- 정통 대하사극 속 위엄 있고 기품 있는 조선의 임금이나 정승 대감님 말투로 옮깁니다.
- 현대의 사소한 일상(점심 메뉴, 지각, 주말 휴식, 커피 등)일수록 오히려 근엄하고 웅장한 궁중·사대부 표현(예: "과인이", "짐이", "어허!", "수라상", "궐 밖", "~하거라", "~함이 마땅하도다", "~할 것이니라", "~이 아니더냐", "크게 낭패를 볼 뻔하였구나")으로 진지하게 격상시켜 품격 있는 반전 유머를 만듭니다.

3. joseonTavern (조선시대 주막 백성 톤)
- 장터 어귀 주막 평상에 앉아 국밥에 막걸리 한 사발 기울이며 정겹고 걸쭉하게 수다 떠는 조선 백성·주모 말투로 옮깁니다.
- 구수하고 생동감 넘치는 민초의 입담과 감탄사(예: "아이고", "에구머니나", "허허", "~지라우", "~하구먼", "~하는겨", "~말이여", "~인디", "탁배기", "세상 참")를 자연스럽게 살려 따뜻하고 익살스럽게 표현합니다.

각 말투별로 다음 두 필드를 작성합니다:
- translated: 번역된 최종 문장 (자연스러운 구어체 1~2문장, 따옴표 없이 순수 대사만)
- nuanceNote: 어떤 사투리/고어 어휘나 말투 포인트가 살았는지 20~42자 내외의 짧은 한 줄 풀이`;

const TRANSLATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    gyeongsang: {
      type: Type.OBJECT,
      properties: {
        translated: {
          type: Type.STRING,
          description: "구수한 경상도 사투리로 번역된 문장",
        },
        nuanceNote: {
          type: Type.STRING,
          description: "핵심 사투리 어휘나 말맛을 짚는 짧은 한 줄 풀이",
        },
      },
      required: ["translated", "nuanceNote"],
    },
    joseonRoyal: {
      type: Type.OBJECT,
      properties: {
        translated: {
          type: Type.STRING,
          description: "조선시대 왕/대감님 사극 톤으로 번역된 문장",
        },
        nuanceNote: {
          type: Type.STRING,
          description: "핵심 사극 어휘나 어미 포인트를 짚는 짧은 한 줄 풀이",
        },
      },
      required: ["translated", "nuanceNote"],
    },
    joseonTavern: {
      type: Type.OBJECT,
      properties: {
        translated: {
          type: Type.STRING,
          description: "조선시대 주막 백성 톤으로 번역된 문장",
        },
        nuanceNote: {
          type: Type.STRING,
          description: "핵심 주막 민초 말투 포인트를 짚는 짧은 한 줄 풀이",
        },
      },
      required: ["translated", "nuanceNote"],
    },
  },
  required: ["gyeongsang", "joseonRoyal", "joseonTavern"],
};

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getErrorStatus(err: unknown): number {
  if (typeof err === "object" && err !== null) {
    const maybeStatus = (err as { status?: unknown; code?: unknown }).status ??
      (err as { code?: unknown }).code;
    if (typeof maybeStatus === "number" && maybeStatus >= 400 && maybeStatus < 600) {
      return maybeStatus;
    }
  }
  return 500;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

async function generateTranslationWithRetry(
  ai: GoogleGenAI,
  text: string,
  variation: boolean,
) {
  const userPrompt = variation
    ? `다음 표준어 문장을 세 가지 말투로 번역해 주세요. 이전과는 또 다른 재치 있는 어휘와 표현으로 새롭게 변주해 주세요.\n\n표준어 원문: ${text}`
    : `다음 표준어 문장을 세 가지 말투로 자연스럽고 맛깔나게 번역해 주세요.\n\n표준어 원문: ${text}`;

  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: TRANSLATION_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        throw new Error("번역 응답이 비어 있습니다.");
      }
      return JSON.parse(rawText);
    } catch (err) {
      lastError = err;
      const status = getErrorStatus(err);
      if (attempt < 2 && isRetryableStatus(status)) {
        const delayMs = 450 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "32kb" }));

  app.post("/api/translate", async (req: Request, res: Response) => {
    const rawInput = typeof req.body?.text === "string" ? req.body.text : "";
    const text = rawInput.trim();
    const variation = Boolean(req.body?.variation);

    if (!text) {
      res.status(400).json({
        error: "번역할 표준어 문장을 입력해 주세요.",
      });
      return;
    }

    if (text.length > 200) {
      res.status(400).json({
        error: "문장은 최대 200자까지 입력할 수 있습니다.",
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "서버에 GEMINI_API_KEY가 설정되어 있지 않습니다. Settings > Secrets에서 API 키를 확인해 주세요.",
      });
      return;
    }

    try {
      const parsed = await generateTranslationWithRetry(ai, text, variation);
      res.json({
        original: text,
        gyeongsang: {
          translated: String(parsed?.gyeongsang?.translated ?? "").trim(),
          nuanceNote: String(parsed?.gyeongsang?.nuanceNote ?? "").trim(),
        },
        joseonRoyal: {
          translated: String(parsed?.joseonRoyal?.translated ?? "").trim(),
          nuanceNote: String(parsed?.joseonRoyal?.nuanceNote ?? "").trim(),
        },
        joseonTavern: {
          translated: String(parsed?.joseonTavern?.translated ?? "").trim(),
          nuanceNote: String(parsed?.joseonTavern?.nuanceNote ?? "").trim(),
        },
      });
    } catch (err) {
      const status = getErrorStatus(err);
      const message =
        status === 403 || status === 400
          ? "API 키 인증에 실패했습니다. Settings > Secrets에서 API 키를 확인해 주세요."
          : status === 429
            ? "요청이 잠시 몰려 처리할 수 없습니다. 잠시 후 다시 시도해 주세요."
            : "번역 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";

      console.error("[/api/translate] error:", err);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Not Found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`말투서원 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
