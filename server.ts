import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Modality } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

const STORY_DATA = {
  cycle: "ИСТОРИИ ПОСЛЕ ПОЛУНОЧИ",
  title: "«Ключ, который отец оставил перед исчезновением»",
  episode: "Серия 1. Последняя ночь",
  paragraphs: [
    {
      id: "p1",
      text: "Есть дома, которые мы запоминаем не потому, что они были большими или красивыми.",
      mood: "Начало рассказа: задумчивое, неторопливое погружение в воспоминания",
    },
    {
      id: "p2",
      text: "Мы помним их запах.",
      mood: "Чувственная деталь: тихий выдох, осязаемая память",
    },
    {
      id: "p3",
      text: "Скрип старой двери.",
      mood: "Ностальгия: звук, знакомый с детства",
    },
    {
      id: "p4",
      text: "Шум воды на кухне.",
      mood: "Обыденность ушедшей жизни",
    },
    {
      id: "p5",
      text: "Свет из окна напротив.",
      mood: "Одинокий ночной пейзаж",
    },
    {
      id: "p6",
      text: "Дерево, которое когда-то посадил отец.",
      mood: "Светлая печаль, связь с отцом",
    },
    {
      id: "p7",
      text: "И даже то, как зимой холодит пол возле входной двери.",
      mood: "Холод, физическое ощущение порога дома",
    },
    {
      id: "p8",
      text: "Иногда кажется, что всё это будет с тобой всегда.",
      mood: "Обманчивое чувство вечности и безопасности",
    },
    {
      id: "p9",
      text: "Пока однажды не наступает день, когда тебе приходится закрыть эту дверь и уйти.",
      mood: "Переломный момент: фатализм и неизбежность",
    },
    {
      id: "p10",
      text: "Не потому, что ты этого хочешь.",
      mood: "Горечь вынужденного выбора",
    },
    {
      id: "p11",
      text: "А потому, что оставаться больше нельзя.",
      mood: "Финальная тайна и решимость перед неизвестным",
    },
  ],
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API 1: Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API 2: Get Story Data
  app.get("/api/story", (_req, res) => {
    res.json(STORY_DATA);
  });

  // API 3: TTS Generation endpoint
  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voice = "Charon", customPrompt } = req.body;
      const textToRead = text || STORY_DATA.paragraphs.map((p) => p.text).join("\n\n");

      const promptDirective = customPrompt || 
`Read the following in a mature, warm, rich male voice with profound emotional depth, lifelike storytelling tone, poignant pauses at every line, and atmospheric midnight cadence:

${textToRead}`;

      const ai = new GoogleGenAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: promptDirective }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice },
            },
          },
        },
      });

      const b64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!b64) {
        return res.status(500).json({ error: "No audio generated from Gemini TTS" });
      }

      const pcmBuffer = Buffer.from(b64, "base64");
      const wavBuffer = pcmToWav(pcmBuffer, 24000, 1, 16);

      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Content-Length", wavBuffer.length.toString());
      return res.send(wavBuffer);
    } catch (err: any) {
      console.error("TTS generation error:", err);
      return res.status(500).json({ error: err.message || "Failed to generate speech" });
    }
  });

  // Vite middleware for dev / static files for prod
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
