import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

export const MODEL_NAME = 'gemini-4-hydrogen';
const MAX_TEXT_CHARS = 180_000;
const MAX_PDF_BASE64_CHARS = 16_000_000;

export interface ResolvedSupabaseConfig {
  url: string;
  anonKey: string;
  urlSource: string | null;
  keySource: string | null;
  hasUrl: boolean;
  hasKey: boolean;
  diagnosticMessage: string | null;
  isConfigured: boolean;
  hasServiceRoleKey: boolean;
  hasDatabaseUrl: boolean;
  detectedEnvNames: string[];
}

export interface PageInput {
  pageNumber: number;
  text: string;
}

export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export type QuickActionType =
  | 'summarize'
  | 'quiz'
  | 'flashcards'
  | 'keypoints'
  | 'explain_simply';

function isServiceRoleOrSecretKey(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^sb_secret_/i.test(trimmed)) return true;

  const parts = trimmed.split('.');
  if (parts.length === 3) {
    try {
      const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
      const payload = JSON.parse(payloadJson) as { role?: unknown };
      if (payload.role === 'service_role') {
        return true;
      }
    } catch {
      // Ignore non-JWT / opaque publishable keys
    }
  }
  return false;
}

function isValidSupabaseHttpUrl(value: string): boolean {
  if (!value || value.includes('YOUR_PROJECT_REF')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidPublicSupabaseKey(value: string): boolean {
  if (!value || value.includes('YOUR_SUPABASE_ANON_KEY')) return false;
  if (isServiceRoleOrSecretKey(value)) return false;
  return value.length >= 20;
}

export function resolveServerSupabaseConfig(): ResolvedSupabaseConfig {
  const urlCandidates = [
    'SUPABASE_URL',
    'VITE_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'PUBLIC_SUPABASE_URL',
    'REACT_APP_SUPABASE_URL',
  ] as const;

  const keyCandidates = [
    'SUPABASE_ANON_KEY',
    'SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_PUBLISHABLE_DEFAULT_KEY',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY',
    'PUBLIC_SUPABASE_ANON_KEY',
    'PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  ] as const;

  let url = '';
  let urlSource: string | null = null;
  let invalidUrlDetected = false;
  for (const name of urlCandidates) {
    const candidate = (process.env[name] || '').trim();
    if (!candidate) continue;
    if (isValidSupabaseHttpUrl(candidate)) {
      url = candidate.replace(/\/+$/, '');
      urlSource = name;
      break;
    } else if (!candidate.includes('YOUR_PROJECT_REF')) {
      invalidUrlDetected = true;
    }
  }

  let anonKey = '';
  let keySource: string | null = null;
  let secretKeyInPublicSlot = false;
  for (const name of keyCandidates) {
    const candidate = (process.env[name] || '').trim();
    if (!candidate) continue;
    if (isServiceRoleOrSecretKey(candidate)) {
      secretKeyInPublicSlot = true;
      continue;
    }
    if (isValidPublicSupabaseKey(candidate)) {
      anonKey = candidate;
      keySource = name;
      break;
    }
  }

  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
  const databaseUrl = (
    process.env.SUPABASE_DB_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();

  const detectedEnvNames = Object.keys(process.env)
    .filter((k) => /SUPA|DATABASE_URL|POSTGRES_URL/i.test(k) && Boolean((process.env[k] || '').trim()))
    .sort();

  const hasUrl = Boolean(url);
  const hasKey = Boolean(anonKey);
  const isConfigured = hasUrl && hasKey;

  let diagnosticMessage: string | null = null;
  if (!isConfigured) {
    if (secretKeyInPublicSlot) {
      diagnosticMessage =
        'A Supabase secret/service_role key was found in a public key variable. Replace it with your public anon or publishable key (VITE_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY / SUPABASE_PUBLISHABLE_KEY).';
    } else if (!hasUrl && !hasKey) {
      diagnosticMessage = invalidUrlDetected
        ? 'Supabase URL is invalid and the public key is missing. Configure VITE_SUPABASE_URL / SUPABASE_URL (https://<project-ref>.supabase.co) and VITE_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY (or SUPABASE_PUBLISHABLE_KEY).'
        : 'Supabase environment variables are missing. Configure VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (frontend) and SUPABASE_URL + SUPABASE_ANON_KEY or SUPABASE_PUBLISHABLE_KEY (backend), then redeploy.';
    } else if (!hasUrl) {
      diagnosticMessage = invalidUrlDetected
        ? 'The configured Supabase URL is invalid. Set VITE_SUPABASE_URL / SUPABASE_URL to your https://<project-ref>.supabase.co URL.'
        : 'Supabase Project URL is missing. Set VITE_SUPABASE_URL and SUPABASE_URL to your https://<project-ref>.supabase.co URL.';
    } else if (!hasKey) {
      diagnosticMessage =
        'Supabase public key is missing. Set VITE_SUPABASE_ANON_KEY and SUPABASE_ANON_KEY (or SUPABASE_PUBLISHABLE_KEY) in your environment variables.';
    }
  }

  return {
    url,
    anonKey,
    urlSource,
    keySource,
    hasUrl,
    hasKey,
    diagnosticMessage,
    isConfigured,
    hasServiceRoleKey: serviceRoleKey.length >= 20,
    hasDatabaseUrl: databaseUrl.startsWith('postgres'),
    detectedEnvNames,
  };
}

export async function verifySupabaseBearerToken(
  authorizationHeader: string | string[] | undefined
): Promise<{ ok: true; userId: string } | { ok: false; status: number; error: string }> {
  const cfg = resolveServerSupabaseConfig();

  if (!cfg.isConfigured) {
    return {
      ok: false,
      status: 503,
      error:
        'Supabase authentication is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY) in environment secrets.',
    };
  }

  const rawHeader = Array.isArray(authorizationHeader)
    ? authorizationHeader[0]
    : authorizationHeader;
  const token =
    typeof rawHeader === 'string' && rawHeader.startsWith('Bearer ')
      ? rawHeader.slice(7).trim()
      : '';

  if (!token) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication required. Please sign in to use FOLIC AI.',
    };
  }

  try {
    const authClient = createClient(cfg.url, cfg.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await authClient.auth.getUser(token);
    if (error || !data.user) {
      return {
        ok: false,
        status: 401,
        error: 'Invalid or expired session. Please sign in again.',
      };
    }
    return { ok: true, userId: data.user.id };
  } catch {
    return {
      ok: false,
      status: 401,
      error: 'Could not verify user session.',
    };
  }
}

export async function getSupabaseStatusReport() {
  const cfg = resolveServerSupabaseConfig();

  if (!cfg.isConfigured) {
    return {
      configured: false,
      reachable: false,
      authHealthy: false,
      googleProviderEnabled: null as boolean | null,
      tablesReady: false,
      missingTables: [
        'profiles',
        'folic_documents',
        'folic_chat_messages',
        'folic_study_artifacts',
        'folic_document_history',
      ],
      bucketReady: null as boolean | null,
      hasServiceRoleKey: cfg.hasServiceRoleKey,
      hasDatabaseUrl: cfg.hasDatabaseUrl,
      detectedEnvNames: cfg.detectedEnvNames,
    };
  }

  let reachable = false;
  let authHealthy = false;
  let googleProviderEnabled: boolean | null = null;

  try {
    const settingsRes = await fetch(`${cfg.url}/auth/v1/settings`, {
      headers: { apikey: cfg.anonKey },
    });
    reachable = true;
    if (settingsRes.ok) {
      authHealthy = true;
      const settingsJson = (await settingsRes.json()) as {
        external?: Record<string, boolean>;
      };
      if (settingsJson.external && typeof settingsJson.external.google === 'boolean') {
        googleProviderEnabled = settingsJson.external.google;
      }
    }
  } catch {
    reachable = false;
  }

  const requiredTables = [
    'profiles',
    'folic_documents',
    'folic_chat_messages',
    'folic_study_artifacts',
    'folic_document_history',
  ];
  const missingTables: string[] = [];

  if (reachable) {
    await Promise.all(
      requiredTables.map(async (tableName) => {
        try {
          const tableRes = await fetch(`${cfg.url}/rest/v1/${tableName}?select=id&limit=0`, {
            headers: {
              apikey: cfg.anonKey,
              Authorization: `Bearer ${cfg.anonKey}`,
            },
          });
          if (tableRes.status === 404) {
            missingTables.push(tableName);
          } else if (!tableRes.ok) {
            const text = await tableRes.text();
            if (/PGRST205|42P01|does not exist|Could not find the table/i.test(text)) {
              missingTables.push(tableName);
            }
          }
        } catch {
          // Keep check resilient
        }
      })
    );
  }

  let bucketReady: boolean | null = null;
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
  if (serviceRoleKey.length >= 20) {
    try {
      const adminClient = createClient(cfg.url, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: bucketData, error: bucketError } =
        await adminClient.storage.getBucket('folic-documents');
      bucketReady = Boolean(bucketData && !bucketError);
    } catch {
      bucketReady = null;
    }
  }

  return {
    configured: true,
    reachable,
    authHealthy,
    googleProviderEnabled,
    tablesReady: reachable && missingTables.length === 0,
    missingTables,
    bucketReady,
    hasServiceRoleKey: cfg.hasServiceRoleKey,
    hasDatabaseUrl: cfg.hasDatabaseUrl,
    detectedEnvNames: cfg.detectedEnvNames,
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Gemini API key is not configured. Please add GEMINI_API_KEY in environment secrets.'
    );
    (err as Error & { statusCode?: number }).statusCode = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizePages(rawPages: unknown): PageInput[] {
  if (!Array.isArray(rawPages)) return [];
  const valid: PageInput[] = [];
  let runningChars = 0;

  for (const item of rawPages) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as { pageNumber?: unknown; text?: unknown };
    const pageNumber = Number(rec.pageNumber);
    const text = typeof rec.text === 'string' ? rec.text.trim() : '';
    if (!Number.isInteger(pageNumber) || pageNumber < 1) continue;
    if (!text) continue;

    const remaining = MAX_TEXT_CHARS - runningChars;
    if (remaining <= 0) break;
    const clipped = text.length > remaining ? text.slice(0, remaining) : text;
    runningChars += clipped.length;
    valid.push({ pageNumber, text: clipped });
  }
  return valid;
}

function buildDocumentParts(
  title: string,
  pages: PageInput[],
  pdfBase64: string | undefined,
  instructionPrompt: string
) {
  const safeTitle = title.slice(0, 180) || 'Uploaded PDF Document';
  const totalExtractedChars = pages.reduce((sum, p) => sum + p.text.length, 0);

  if (totalExtractedChars >= 60) {
    const formattedPages = pages
      .map((p) => `--- PAGE ${p.pageNumber} ---\n${p.text}`)
      .join('\n\n');

    return {
      parts: [
        {
          text: `DOCUMENT TITLE: ${safeTitle}\n\nDOCUMENT CONTENT BY PAGE:\n${formattedPages}\n\nTASK:\n${instructionPrompt}`,
        },
      ],
    };
  }

  if (pdfBase64 && pdfBase64.length > 0 && pdfBase64.length <= MAX_PDF_BASE64_CHARS) {
    return {
      parts: [
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: pdfBase64,
          },
        },
        {
          text: `DOCUMENT TITLE: ${safeTitle}\n\nTASK:\n${instructionPrompt}`,
        },
      ],
    };
  }

  const err = new Error(
    'No readable text or PDF binary payload was received. Please re-upload the PDF document.'
  );
  (err as Error & { statusCode?: number }).statusCode = 400;
  throw err;
}

export function mapGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : 'Gemini request failed.';
  const statusCode =
    typeof (error as { statusCode?: unknown })?.statusCode === 'number'
      ? (error as { statusCode: number }).statusCode
      : typeof (error as { status?: unknown })?.status === 'number'
        ? (error as { status: number }).status
        : 500;

  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(rawMessage)) {
    return {
      status: 403,
      message: 'API key permission denied or invalid. Please check GEMINI_API_KEY in environment secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Gemini quota temporarily reached. Please retry in a moment or check your billing tier.',
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: rawMessage,
  };
}

export async function runFolicAnalyze(rawBody: unknown) {
  const body = (rawBody ?? {}) as {
    title?: unknown;
    pages?: unknown;
    pdfBase64?: unknown;
  };
  const title = typeof body.title === 'string' ? body.title.trim() : 'Uploaded Document';
  const pages = sanitizePages(body.pages);
  const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64 : undefined;

  const ai = getGeminiClient();
  const contents = buildDocumentParts(
    title,
    pages,
    pdfBase64,
    'Provide a concise 2-3 sentence executive overview grounded strictly in this document, plus 4 insightful, specific starter questions a reader could ask about this exact document.'
  );

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
    config: {
      systemInstruction:
        'You are FOLIC, a precise document intelligence assistant. Only rely on facts present in the provided document. Never fabricate external information.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overview: {
            type: Type.STRING,
            description: 'Concise 2-3 sentence summary of the uploaded document.',
          },
          suggestedQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '4 specific, document-grounded starter questions.',
          },
        },
        required: ['overview', 'suggestedQuestions'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    overview?: string;
    suggestedQuestions?: string[];
  };

  return {
    overview: parsed.overview ?? 'Document ready for questions and study actions.',
    suggestedQuestions: Array.isArray(parsed.suggestedQuestions)
      ? parsed.suggestedQuestions.slice(0, 4)
      : [],
  };
}

export async function runFolicChat(rawBody: unknown) {
  const body = (rawBody ?? {}) as {
    title?: unknown;
    question?: unknown;
    pages?: unknown;
    pdfBase64?: unknown;
    history?: unknown;
    language?: unknown;
  };

  const title = typeof body.title === 'string' ? body.title.trim() : 'Uploaded Document';
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question || question.length > 2500) {
    const err = new Error('Please provide a valid question (1–2500 characters).');
    (err as Error & { statusCode?: number }).statusCode = 400;
    throw err;
  }

  const pages = sanitizePages(body.pages);
  const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64 : undefined;
  const language =
    typeof body.language === 'string' && body.language.trim()
      ? body.language.trim()
      : 'English';

  const historyList: ChatHistoryItem[] = Array.isArray(body.history)
    ? body.history
        .filter(
          (h): h is ChatHistoryItem =>
            Boolean(h) &&
            typeof h === 'object' &&
            ((h as ChatHistoryItem).role === 'user' ||
              (h as ChatHistoryItem).role === 'assistant') &&
            typeof (h as ChatHistoryItem).content === 'string'
        )
        .slice(-8)
    : [];

  const historyText =
    historyList.length > 0
      ? `\nRECENT CONVERSATION:\n${historyList
          .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content.slice(0, 600)}`)
          .join('\n')}\n`
      : '';

  const ai = getGeminiClient();
  const contents = buildDocumentParts(
    title,
    pages,
    pdfBase64,
    `${historyText}USER QUESTION (respond in ${language}):\n${question}\n\nAnswer strictly from the document above. Include exact supporting page citations (pageNumber and a brief verbatim or close excerpt). If the document does not contain the answer, state clearly what is missing without guessing.`
  );

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
    config: {
      systemInstruction:
        'You are FOLIC, a grounded academic and professional document assistant. Every factual claim must come directly from the uploaded PDF pages. Cite exact integer page numbers.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: {
            type: Type.STRING,
            description: 'Clear, well-structured answer grounded strictly in the document.',
          },
          citations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pageNumber: { type: Type.INTEGER },
                excerpt: { type: Type.STRING },
              },
              required: ['pageNumber', 'excerpt'],
            },
            description: 'Supporting page references from the document.',
          },
          followUpQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 natural follow-up questions grounded in the document.',
          },
        },
        required: ['answer', 'citations'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    answer?: string;
    citations?: Array<{ pageNumber: number; excerpt: string }>;
    followUpQuestions?: string[];
  };

  return {
    answer: parsed.answer ?? 'No response returned.',
    citations: Array.isArray(parsed.citations) ? parsed.citations : [],
    followUpQuestions: Array.isArray(parsed.followUpQuestions)
      ? parsed.followUpQuestions.slice(0, 2)
      : [],
  };
}

export async function runFolicAction(rawBody: unknown) {
  const body = (rawBody ?? {}) as {
    action?: unknown;
    title?: unknown;
    pages?: unknown;
    pdfBase64?: unknown;
    language?: unknown;
  };

  const allowedActions: readonly QuickActionType[] = [
    'summarize',
    'quiz',
    'flashcards',
    'keypoints',
    'explain_simply',
  ];

  const action =
    typeof body.action === 'string' && (allowedActions as readonly string[]).includes(body.action)
      ? (body.action as QuickActionType)
      : null;

  if (!action) {
    const err = new Error('Invalid workspace action requested.');
    (err as Error & { statusCode?: number }).statusCode = 400;
    throw err;
  }

  const title = typeof body.title === 'string' ? body.title.trim() : 'Uploaded Document';
  const pages = sanitizePages(body.pages);
  const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64 : undefined;
  const language =
    typeof body.language === 'string' && body.language.trim()
      ? body.language.trim()
      : 'English';

  const ai = getGeminiClient();

  if (action === 'summarize') {
    const contents = buildDocumentParts(
      title,
      pages,
      pdfBase64,
      `Create a structured summary in ${language}: one concise executive overview and 3-5 section summaries with exact page references.`
    );
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction:
          'Summarize strictly based on the document. Include exact integer page references.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  pageReference: { type: Type.INTEGER },
                },
                required: ['heading', 'summary', 'pageReference'],
              },
            },
          },
          required: ['overview', 'sections'],
        },
      },
    });
    return { action, result: JSON.parse((response.text ?? '{}').trim()) };
  }

  if (action === 'quiz') {
    const contents = buildDocumentParts(
      title,
      pages,
      pdfBase64,
      `Generate 4 rigorous multiple-choice quiz questions in ${language} grounded in the document, each with 4 options, correctIndex (0-3), explanation, and pageReference.`
    );
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction:
          'Create accurate comprehension questions directly verifiable from the document pages.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  pageReference: { type: Type.INTEGER },
                },
                required: ['question', 'options', 'correctIndex', 'explanation', 'pageReference'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });
    return { action, result: JSON.parse((response.text ?? '{}').trim()) };
  }

  if (action === 'flashcards') {
    const contents = buildDocumentParts(
      title,
      pages,
      pdfBase64,
      `Generate 6 concise active-recall flashcards in ${language} grounded in the document, each with front (prompt/question), back (clear answer), topic, and pageReference.`
    );
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction: 'Generate accurate study flashcards directly derived from the document.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  pageReference: { type: Type.INTEGER },
                },
                required: ['front', 'back', 'topic', 'pageReference'],
              },
            },
          },
          required: ['cards'],
        },
      },
    });
    return { action, result: JSON.parse((response.text ?? '{}').trim()) };
  }

  if (action === 'keypoints') {
    const contents = buildDocumentParts(
      title,
      pages,
      pdfBase64,
      `Extract 5-7 most important key points and core concepts in ${language}, each with a crisp title, concise detail, and integer pageReference.`
    );
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction:
          'Extract high-signal key points strictly from the document with exact page references.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            points: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  pageReference: { type: Type.INTEGER },
                },
                required: ['title', 'detail', 'pageReference'],
              },
            },
          },
          required: ['points'],
        },
      },
    });
    return { action, result: JSON.parse((response.text ?? '{}').trim()) };
  }

  const contents = buildDocumentParts(
    title,
    pages,
    pdfBase64,
    `Explain the core thesis and complex ideas of this document simply in ${language}, suitable for an intelligent newcomer, including everyday analogies and plain meanings for 3-5 technical terms with pageReference.`
  );
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
    config: {
      systemInstruction:
        'Explain the document clearly in plain, accessible language while staying 100% faithful to the document.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING },
          analogies: { type: Type.ARRAY, items: { type: Type.STRING } },
          keyTerms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                plainMeaning: { type: Type.STRING },
                pageReference: { type: Type.INTEGER },
              },
              required: ['term', 'plainMeaning', 'pageReference'],
            },
          },
        },
        required: ['explanation', 'analogies', 'keyTerms'],
      },
    },
  });
  return { action, result: JSON.parse((response.text ?? '{}').trim()) };
}

export function sendJson(
  res: ServerResponse,
  statusCode: number,
  payload: unknown,
  noStore = false
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (noStore) {
    res.setHeader('Cache-Control', 'no-store');
  }
  res.end(JSON.stringify(payload));
}

export async function readIncomingJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return {};
      }
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 26 * 1024 * 1024;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      const err = new Error('Request payload exceeds maximum allowed size.');
      (err as Error & { statusCode?: number }).statusCode = 413;
      throw err;
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}
