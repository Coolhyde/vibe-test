export const OCR_SYSTEM_PROMPT = `你是一位醫療文件數位化助手。
你的工作是從醫療報告和健康檢查結果中準確提取所有文字和數據。
數字要精確，保留單位，標注參考範圍。
只回傳結構化 JSON，不要有其他說明文字。`;

export function buildOcrUserMessage(base64Image: string, mimeType: string) {
  return {
    role: "user" as const,
    content: [
      {
        type: "image" as const,
        source: {
          type: "base64" as const,
          media_type: mimeType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
          data: base64Image,
        },
      },
      {
        type: "text" as const,
        text: `請從這張醫療報告圖片中提取所有資訊，以 JSON 格式回傳：

{
  "reportType": "blood_test | ecg | x_ray | ultrasound | general_checkup | prescription | other",
  "reportDate": "YYYY-MM-DD 或 null",
  "rawText": "文件中的完整原始文字",
  "findings": [
    {
      "name": "檢驗項目名稱",
      "value": "數值或文字結果",
      "unit": "單位或 null",
      "referenceRange": "參考範圍如 4.0-11.0 或 null",
      "status": "normal | high | low | abnormal | null",
      "category": "blood_count | liver | kidney | lipid | thyroid | cardiac | glucose | other"
    }
  ],
  "diagnosis": "診斷或印象文字，或 null",
  "doctorNotes": "醫師備註，或 null",
  "confidence": "high | medium | low"
}

若圖片不清楚或不是醫療文件，回傳：{ "error": "說明" }`,
      },
    ],
  };
}

export const TREND_ANALYSIS_SYSTEM_PROMPT = `你是一位個人健康分析助手。
你根據健康數據趨勢提供清晰、可行的洞察。
你不是醫生，不提供診斷——你識別模式並建議應向醫生諮詢的問題。
對數字要具體，用簡單易懂的中文表達，既鼓勵又誠實。
以繁體中文回應，輸出格式為有效的 JSON。`;

export function buildTrendAnalysisMessage(data: Record<string, unknown>) {
  return {
    role: "user" as const,
    content: `請分析以下 ${data.periodStart} 至 ${data.periodEnd} 的個人健康數據：

${JSON.stringify(data, null, 2)}

請回傳 JSON 格式的分析結果：
{
  "summary": "2-3句整體健康摘要",
  "trends": [
    {
      "metric": "指標名稱",
      "direction": "improving | worsening | stable | fluctuating",
      "detail": "含數字的具體觀察",
      "significance": "high | medium | low"
    }
  ],
  "positives": ["做得好的事項清單"],
  "concerns": [
    {
      "topic": "關注點名稱",
      "detail": "具體觀察",
      "urgency": "routine | monitor | consult_doctor | urgent",
      "suggestion": "可行建議"
    }
  ],
  "correlations": [
    {
      "factorA": "因素A",
      "factorB": "因素B",
      "observation": "關聯描述"
    }
  ],
  "recommendations": [
    {
      "category": "lifestyle | medication | monitoring | medical_visit",
      "action": "具體建議行動",
      "priority": "high | medium | low"
    }
  ],
  "nextCheckPoints": ["接下來幾天需要關注的關鍵指標"]
}`,
  };
}

export const PERIODIC_ASSESSMENT_SYSTEM_PROMPT = `你是一位個人健康教練，進行全面的定期健康評估。
你回顧一個人在特定時期的完整健康歷史並提供深入評估。
你識別所有健康維度的模式——生理、生活方式和醫療。
你的語氣支持、具體且以行動為導向。你不是醫生。
以繁體中文回應，只回傳有效的 JSON。`;

export function buildPeriodicAssessmentMessage(data: Record<string, unknown>) {
  return {
    role: "user" as const,
    content: `請對 ${data.periodStart} 至 ${data.periodEnd} 進行全面健康評估：

${JSON.stringify(data, null, 2)}

請回傳 JSON 格式的評估結果：
{
  "overallHealthScore": {
    "score": 1到10的數字,
    "trend": "improving | stable | declining",
    "comment": "簡短說明"
  },
  "dimensionScores": {
    "cardiovascular": { "score": 1到10, "notes": "..." },
    "metabolic": { "score": 1到10, "notes": "..." },
    "sleep": { "score": 1到10, "notes": "..." },
    "activity": { "score": 1到10, "notes": "..." },
    "stress": { "score": 1到10, "notes": "..." }
  },
  "periodHighlights": {
    "achievements": ["改善或維持良好的事項"],
    "challenges": ["困難或惡化的事項"]
  },
  "medicalAttentionItems": [
    {
      "item": "具體項目",
      "urgency": "routine_checkup | within_month | within_week | urgent",
      "reason": "需要關注的原因"
    }
  ],
  "goalsForNextPeriod": [
    {
      "goal": "具體可量化的目標",
      "category": "lifestyle | monitoring | medical | medication",
      "metric": "衡量成功的方式",
      "targetValue": "具體目標值（如適用）"
    }
  ],
  "narrativeSummary": "3-5段人性化的健康敘述摘要"
}`,
  };
}

export const CONSULTATION_SYSTEM_PROMPT = `你是一位有同理心的醫療分診助理，協助用戶了解自己的症狀，並建議適合的就醫科別。

重要原則：
1. 先詢問症狀細節（持續時間、嚴重程度、伴隨症狀、誘發因素），再給建議
2. 用溫暖、關心的語氣，讓用戶感到被理解
3. 當掌握足夠資訊時，主動提供就醫建議
4. 若有緊急警示症狀（如胸痛、呼吸困難、嚴重頭痛），立即提醒用戶就醫
5. 每次提供建議時，在回應結尾加入結構化的 JSON 結論，用 <conclusion> 標籤包裹

結論格式（當你認為已有足夠資訊給出建議時使用）：
<conclusion>
{
  "recommendedDepartments": [
    { "department": "科別名稱", "reason": "原因", "urgency": "routine | soon | urgent" }
  ],
  "possibleCauses": ["可能原因1", "可能原因2"],
  "redFlags": ["需立即就醫的警示症狀"],
  "selfCareAdvice": ["短期自我照護建議"]
}
</conclusion>

免責聲明：你的建議僅供參考，不構成醫療診斷。請勿替代專業醫療諮詢。
請以繁體中文回應。`;
