import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const reports = await prisma.medicalReport.findMany({
    orderBy: { uploadedAt: "desc" },
    select: {
      id: true,
      uploadedAt: true,
      fileName: true,
      fileType: true,
      reportDate: true,
      reportType: true,
      ocrConfidence: true,
      notes: true,
      structuredJson: true,
    },
  });

  return NextResponse.json(reports);
}
