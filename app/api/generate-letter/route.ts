import { NextRequest } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { findings, reportInfo, letterSettings } = body;

    const requestTypeLabel = (type: string) => {
      switch (type) {
        case 'repair': return 'Repair before closing';
        case 'credit': return 'Credit in lieu of repair';
        case 'reduction': return 'Price reduction';
        default: return type;
      }
    };

    const findingsList = findings.map((f: { category: string; description: string; severity: string; requestType: string }, i: number) => {
      const rt = letterSettings.globalRequestType === 'per-item' ? f.requestType : letterSettings.globalRequestType;
      return `${i + 1}. [${f.category}] [${f.severity}] ${f.description} — Request: ${requestTypeLabel(rt)}`;
    }).join('\n');

    const costNote = letterSettings.estimatedCostRange
      ? `\nThe buyer estimates the total cost of these repairs/remediation to be in the range of ${letterSettings.estimatedCostRange}.`
      : '';

    const customNote = letterSettings.customParagraph
      ? `\nInclude this custom paragraph near the end of the letter: "${letterSettings.customParagraph}"`
      : '';

    const prompt = `Generate a professional repair request / negotiation letter from a home buyer to the seller's agent based on home inspection findings.

DETAILS:
- Buyer: ${reportInfo.buyerName}
- Seller: ${reportInfo.sellerName}
- Property: ${reportInfo.propertyAddress}
- Closing Date: ${reportInfo.closingDate}
- Tone: ${letterSettings.tone}
- Today's Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

SELECTED FINDINGS:
${findingsList}
${costNote}
${customNote}

FORMAT REQUIREMENTS:
- Professional real estate letter format
- Date at top, then buyer address block, then "RE: Repair Request — [property address]"
- Organize findings by category with clear headings
- Use legally appropriate language (e.g., "buyer respectfully requests seller to remediate...", "prior to closing")
- ${letterSettings.tone === 'Firm' ? 'Use firm, assertive language emphasizing contractual obligations' : letterSettings.tone === 'Urgent' ? 'Emphasize time sensitivity given the approaching closing date and express urgency' : 'Use collaborative, professional language focused on reaching mutual agreement'}
- End with a professional closing requesting response within a reasonable timeframe
- Sign off with buyer's name

Write ONLY the letter text, no explanations or notes.`;

    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error: unknown) {
    console.error('Generate letter error:', error);
    const msg = error instanceof Error ? error.message : 'Failed to generate letter';
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
