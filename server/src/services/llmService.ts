export interface ExplainedTopic {
  title: string;
  page: number;
  explanation: string;
  memoryTrick: string;
  realLifeExample: string;
}

export async function generateTopicExplanations(
  pages: { page: number; text: string }[],
  lang: 'en' | 'bn'
): Promise<ExplainedTopic[]> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('Setup error: GEMINI_API_KEY or GROQ_API_KEY is not configured in server/.env');
  }

  const context = pages
    .slice(0, 12)
    .map((p) => `[Page ${p.page}]: ${p.text.slice(0, 800)}`)
    .join('\n\n');

  const prompt = `You are an expert, friendly university tutor (like ChatGPT/Gemini).
You fluently understand English, Bangla (বাংলা), and Banglish (Romanized Bangla such as "eta ki", "sohoj vabe bujhao", "exam er jonno ki porbo").
Based ONLY on the following lecture pages, identify the core topics (ignore course codes, week numbers, and slide headers).
Write every response clearly in ${
    lang === 'bn' ? 'natural, clean, professional Bangla (বাংলা)' : 'clear, beginner-friendly English'
  }.
Never output garbled text, broken glyphs, or shallow 1-line summaries.
Each explanation must be easy to understand in one reading, include a memorable trick/mnemonic, and give a relatable real-life example.

Return ONLY valid JSON matching this exact schema:
{"topics":[{"title":"string","page":1,"explanation":"clear, complete 3-5 sentence explanation","memoryTrick":"memorable mnemonic/trick","realLifeExample":"concrete real-life example"}]}

Lecture content:
${context}`;

  const callLlm = async (): Promise<string> => {
    if (process.env.GEMINI_API_KEY) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      }),
    });
    if (!res.ok) throw new Error(`Groq API error: ${res.status}`);
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return data.choices?.[0]?.message?.content || '';
  };

  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await callLlm();
    try {
      const parsed = JSON.parse(raw) as { topics?: ExplainedTopic[] };
      if (Array.isArray(parsed.topics) && parsed.topics.length > 0) {
        return parsed.topics;
      }
    } catch {
      // retry once on invalid JSON
    }
  }
  throw new Error('LLM returned invalid JSON after 1 retry');
}
