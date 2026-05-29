import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

function generateLocalOfflineFallback(concept: string) {
  const clean = concept.substring(0, 45) + (concept.length > 45 ? '...' : '');
  return {
    nodes: [
      {
        type: 'Strategy',
        label: `Traffic Source: for ${clean}`,
        description: `Target high-affinity audiences seeking solution related to: ${concept}`,
        color: 'sky',
        x: 50,
        y: 180,
      },
      {
        type: 'Funnel Step',
        label: 'Lead Magnet Hook Page',
        description: `Deliver quick-val checklist/template related to ${clean} in exchange for email details.`,
        color: 'violet',
        x: 280,
        y: 180,
      },
      {
        type: 'Idea',
        label: 'Valuable Interactive Offer',
        description: 'Engage visitor with dynamic calculator, case study, or exclusive onboarding deck.',
        color: 'violet',
        x: 510,
        y: 180,
      },
      {
        type: 'Funnel Step',
        label: 'Secure Digital Cart',
        description: 'Core sales checkout flow with single-click payment option + premium order bumps.',
        color: 'emerald',
        x: 740,
        y: 120,
      },
      {
        type: 'Task',
        label: 'Post-Sale Call Booking',
        description: 'Initiate immediate automated calendar invite to onboard customer and scale ticket size.',
        color: 'zinc',
        x: 740,
        y: 320,
      },
      {
        type: 'Note',
        label: 'Lifetime Value Nurture',
        description: '3-day high-open rate email drip following up with actionable hacks on the subject.',
        color: 'amber',
        x: 970,
        y: 180,
      },
    ],
    connections: [
      { fromIndex: 0, toIndex: 1, label: 'Interactive click' },
      { fromIndex: 1, toIndex: 2, label: 'Email submitted' },
      { fromIndex: 2, toIndex: 3, label: 'Core checkout link' },
      { fromIndex: 3, toIndex: 4, label: 'Optional scale path' },
      { fromIndex: 3, toIndex: 5, label: 'Auto delivery link' },
    ],
  };
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({ idea: '', language: 'English' }));
  const { idea, language = 'English' } = body;

  if (!idea) {
    return NextResponse.json(
      { error: 'Missing campaign idea or business concept to guide' },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key' || apiKey.trim() === '') {
    console.warn('GEMINI_API_KEY not configured. Using offline fallback.');
    const mockResult = generateLocalOfflineFallback(idea);
    return NextResponse.json({
      ...mockResult,
      warning:
        'Running in offline mode. Add GEMINI_API_KEY to enable AI generation.',
    });
  }

  try {
    const client = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'flowmind-app',
        },
      },
    });

    const prompt = `You are a world-class growth-marketing architect, startup founder, and visual funnel modeler.
Create a detailed marketing campaign funnel, brainstorming idea nodes, tasks, and strategy steps on an infinite layout.

Business Concept / Product prompt: "${idea}"
Respond strictly in JSON format matching the specifications, translated to ${language}.

You need to output exactly a flow consisting of nodes and directed connections. Each node has a type, label, description, color, and coordinates x, y.
Arrange the items horizontally to flow from left to right.
Stagger coordinates logically:
- Step 1 (Traffic or Bio entry / Strategy) at X: 50, Y: 180
- Step 2 (Funnel Squeeze or Optin Step) at X: 280, Y: 180
- Step 3 (Main Content / Video / Case Study / Interactive) at X: 510, Y: 180
- Step 4 (Closing Call or Cart Checkout element) at X: 740, Y: 120
- Step 5 (Alternative or Downsell path) at X: 740, Y: 320
- Step 6 (Final conversion or thank you outcome) at X: 970, Y: 180

You can add up to 8 nodes total to convey excellent professional quality.
Colors to use: 'violet' (for growth strategy), 'emerald' (for conversion pages/checkouts), 'amber' (for secondary offers), 'rose' (for risk management / down-sells), 'sky' (for public channels/traffic), and 'zinc' (for detailed notes/tasks).`;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert digital agency designer. Always respond with perfectly sound, structured JSON. Do not write text greetings. Only return raw JSON array.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nodes: {
              type: Type.ARRAY,
              description: 'Array of visual thinking boxes to place on whiteboard',
              items: {
                type: Type.OBJECT,
                properties: {
                  type: {
                    type: Type.STRING,
                    description:
                      'Must be exactly one of: Idea, Funnel Step, Task, Note, Strategy',
                  },
                  label: {
                    type: Type.STRING,
                    description: 'Brief display title',
                  },
                  description: {
                    type: Type.STRING,
                    description: 'Actionable 1-sentence growth-marketing tactic description',
                  },
                  color: {
                    type: Type.STRING,
                    description: 'One of: violet, emerald, amber, rose, sky, zinc',
                  },
                  x: {
                    type: Type.INTEGER,
                    description: 'Grid X position horizontally',
                  },
                  y: {
                    type: Type.INTEGER,
                    description: 'Grid Y position vertically',
                  },
                },
                required: ['type', 'label', 'description', 'color', 'x', 'y'],
              },
            },
            connections: {
              type: Type.ARRAY,
              description: 'A array represent connecting links between the generated nodes',
              items: {
                type: Type.OBJECT,
                properties: {
                  fromIndex: {
                    type: Type.INTEGER,
                    description: 'The 0-based index of source node',
                  },
                  toIndex: {
                    type: Type.INTEGER,
                    description: 'The 0-based index of target node',
                  },
                  label: {
                    type: Type.STRING,
                    description: 'Optional flow action explanation',
                  },
                },
                required: ['fromIndex', 'toIndex'],
              },
            },
          },
          required: ['nodes', 'connections'],
        },
      },
    });

    const responseText = response.text || '{}';
    const sanitized = responseText.substring(
      responseText.indexOf('{'),
      responseText.lastIndexOf('}') + 1
    );

    const payload = JSON.parse(sanitized);
    return NextResponse.json(payload);
  } catch (error: any) {
    console.error('AI Funnel Generation failed:', error);
    return NextResponse.json(
      {
        error: 'Failed to connect to AI. Using offline fallback.',
        details: error.message,
        fallback: generateLocalOfflineFallback(idea || 'product'),
      },
      { status: 500 }
    );
  }
}
