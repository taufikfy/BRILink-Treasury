// Supabase Edge Function: ai-assistant
// Fast Gemini Flash / Flash-Lite mode dengan auto-discovery & thinking minimal

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AiRequestBody {
  mode: 'audit' | 'liquidity' | 'chat';
  prompt: string;
  systemPrompt: string;
}

let cachedDiscoveredModels: string[] | null = null;

async function getAvailableFlashModels(apiKey: string): Promise<string[]> {
  if (cachedDiscoveredModels && cachedDiscoveredModels.length > 0) {
    return cachedDiscoveredModels;
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const models = (data?.models ?? []) as Array<{
      name?: string;
      supportedGenerationMethods?: string[];
    }>;

    const candidates = models
      .filter((m) => {
        const n = (m.name ?? '').toLowerCase();
        return (
          n.includes('gemini') &&
          n.includes('flash') &&
          !n.includes('image') &&
          !n.includes('tts') &&
          !n.includes('audio') &&
          !n.includes('live') &&
          (m.supportedGenerationMethods ?? []).includes('generateContent')
        );
      })
      .map((m) => (m.name ?? '').replace(/^models\//, ''));

    // Prioritaskan flash-lite dulu (paling cepat & jarang antre), lalu flash terbaru
    candidates.sort((a, b) => {
      const aLite = a.includes('lite') ? 0 : 1;
      const bLite = b.includes('lite') ? 0 : 1;
      if (aLite !== bLite) return aLite - bLite;
      return b.localeCompare(a);
    });

    cachedDiscoveredModels = candidates;
    return candidates;
  } catch {
    return [];
  }
}

async function callGeminiModel(
  model: string,
  apiKey: string,
  prompt: string,
  systemPrompt: string,
  useThinkingConfig: boolean
): Promise<{ ok: true; text: string } | { ok: false; status: number; detail: string }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const generationConfig: Record<string, unknown> = {
    temperature: 0.3,
    maxOutputTokens: 650,
  };

  if (useThinkingConfig) {
    if (model.includes('2.5')) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    } else {
      generationConfig.thinkingConfig = { thinkingLevel: 'MINIMAL' };
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      if (text) return { ok: true, text };
      return { ok: false, status: 502, detail: 'Empty response from Gemini' };
    }

    return { ok: false, status: res.status, detail: await res.text() };
  } catch (err) {
    return {
      ok: false,
      status: 504,
      detail: err instanceof Error ? err.message : 'Timeout',
    };
  } finally {
    clearTimeout(timeout);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const startedAt = Date.now();

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY belum dikonfigurasi di Supabase Secrets.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = (await req.json()) as AiRequestBody;
    const models = await getAvailableFlashModels(apiKey);
    const queue = models.length > 0 ? models : ['gemini-flash-lite-latest', 'gemini-3.8-flash'];

    let lastError = 'Gemini API gagal merespons.';

    for (const model of queue.slice(0, 6)) {
      let result = await callGeminiModel(model, apiKey, body.prompt, body.systemPrompt, true);
      // Jika thinkingConfig tidak didukung model ini (400), coba langsung tanpa thinkingConfig
      if (!result.ok && result.status === 400) {
        result = await callGeminiModel(model, apiKey, body.prompt, body.systemPrompt, false);
      }

      if (result.ok) {
        return new Response(
          JSON.stringify({
            text: result.text,
            model,
            latencyMs: Date.now() - startedAt,
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      lastError = `Model ${model} (${result.status}): ${result.detail}`;
      if (result.status === 401 || result.status === 403) break;
    }

    return new Response(
      JSON.stringify({
        error: lastError,
        triedModels: queue.slice(0, 6),
        latencyMs: Date.now() - startedAt,
      }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
