import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    let reportText = formData.get('text') as string | null;
    const file = formData.get('file') as File | null;

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      // Dynamic import for pdf-parse
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require('pdf-parse');
      const pdfData = await pdfParse(buffer);
      reportText = pdfData.text;
    }

    if (!reportText || reportText.trim().length < 50) {
      return NextResponse.json({ error: 'Report text is too short or missing' }, { status: 400 });
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `Analyze this home inspection report and extract ALL defects/findings. Return a JSON array of objects with these fields:
- "id": unique string id (e.g., "f1", "f2")
- "category": one of Structural, Electrical, Plumbing, HVAC, Roofing, Exterior, Interior, Appliances, Safety, Other
- "description": clear description of the defect
- "severity": "Critical", "Major", or "Minor"

Critical = safety hazard or major structural issue requiring immediate attention
Major = significant defect that affects function or value
Minor = cosmetic or minor maintenance item

Return ONLY the JSON array, no other text.

INSPECTION REPORT:
${reportText}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response format' }, { status: 500 });
    }

    // Extract JSON from response (handle markdown code blocks)
    let jsonText = content.text.trim();
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1].trim();
    }

    const findings = JSON.parse(jsonText);
    return NextResponse.json({ findings });
  } catch (error: unknown) {
    console.error('Parse report error:', error);
    const msg = error instanceof Error ? error.message : 'Failed to parse report';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
