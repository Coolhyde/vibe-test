import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { anthropic, MODEL } from "@/lib/anthropic";
import { OCR_SYSTEM_PROMPT, buildOcrUserMessage } from "@/lib/prompts";
import { z } from "zod";

const ocrSchema = z.object({
  base64Image: z.string(),
  mimeType: z.string(),
  fileName: z.string(),
  reportDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  const body = await request.json();
  const { base64Image, mimeType, fileName, reportDate, notes } = ocrSchema.parse(body);

  const message = buildOcrUserMessage(base64Image, mimeType);

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: [
      {
        type: "text",
        text: OCR_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [message],
  });

  const rawText = response.content.find((b) => b.type === "text")?.text ?? "{}";

  let structured: Record<string, unknown> = {};
  try {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      structured = JSON.parse(jsonMatch[0]);
    }
  } catch {
    structured = { error: "Failed to parse OCR result", rawText };
  }

  const report = await prisma.medicalReport.create({
    data: {
      fileName,
      fileType: mimeType,
      fileBase64: base64Image,
      reportDate: reportDate ? new Date(reportDate) : null,
      reportType: (structured.reportType as string) ?? null,
      rawOcrText: (structured.rawText as string) ?? rawText,
      structuredJson: JSON.stringify(structured),
      ocrConfidence: (structured.confidence as string) ?? null,
      notes: notes ?? null,
    },
  });

  return NextResponse.json({ report, structured }, { status: 201 });
}
