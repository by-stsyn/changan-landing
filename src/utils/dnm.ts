import { getCalltouchSessionId } from "../components/calltouch";

export const DNM_DEALER_CODE = "EURUS06308";
export const DNM_DISTRIBUTOR_ID = 3;
export const DNM_BRAND_ID = 140;
export const DNM_CHANNEL_ID = 2;
export const DNM_QUEUE_STORAGE_KEY = "changan_dnm_queue";

/**
 * Official DNM Model IDs from GET /api/model?is_recent=1 (brand_id: 140)
 * Ordered from most specific to least specific for substring matching.
 */
const DNM_MODEL_MAP: Array<{ patterns: string[]; id: number }> = [
  { patterns: ["star truck plus"], id: 22817 },
  { patterns: ["new star truck", "star truck"], id: 9822 },
  { patterns: ["star five"], id: 22818 },
  { patterns: ["hunter plus"], id: 22282 },
  { patterns: ["hunter"], id: 22281 },
  { patterns: ["uni-k idd", "uni k idd"], id: 22947 },
  { patterns: ["uni-k", "uni k"], id: 21290 },
  { patterns: ["uni-s", "uni s"], id: 23358 },
  { patterns: ["uni-t", "uni t"], id: 22280 },
  { patterns: ["uni-v", "uni v"], id: 21912 },
  { patterns: ["uni-z", "uni z"], id: 24341 },
  { patterns: ["cs35 max", "cs35max"], id: 24265 },
  { patterns: ["cs35 plus", "cs35plus", "cs35"], id: 22272 },
  { patterns: ["cs55 plus", "cs55plus"], id: 21768 },
  { patterns: ["cs55"], id: 18536 },
  { patterns: ["cs75 pro", "cs75pro"], id: 24295 },
  { patterns: ["cs75 plus", "cs75plus", "cs75"], id: 18759 },
  { patterns: ["cs85"], id: 21906 },
  { patterns: ["cs95 new", "cs95new"], id: 22799 },
  { patterns: ["cs95"], id: 21909 },
  { patterns: ["eado plus", "eado"], id: 22273 },
  { patterns: ["lamore"], id: 22741 },
  { patterns: ["alsvin"], id: 22271 },
];

const FORM_TYPE_LABELS: Record<string, string> = {
  hero_final_price: "Получить финальную цену (главный экран)",
  booking: "Бронирование автомобиля из каталога",
  calculator: "Кредитный калькулятор",
  final_cta: "Запрос персонального дилерского предложения",
  exit_intent: "Персональный бонус руководителя (-100 000 ₽)",
};

export function resolveDnmModelId(text?: string): number | undefined {
  if (!text) return undefined;
  const normalized = text.toLowerCase().replace(/\s+/g, " ").trim();
  for (const entry of DNM_MODEL_MAP) {
    for (const pattern of entry.patterns) {
      if (normalized.includes(pattern)) {
        return entry.id;
      }
    }
  }
  return undefined;
}

export function formatDnmPhone(rawPhone: string): string {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    return `+7${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits.startsWith("9")) {
    return `+7${digits}`;
  }
  return digits ? `+${digits}` : "";
}

/**
 * Per DNM Spec Section 2.4:
 * - If name is absent, pass "Не указано".
 * - Strip accidental "тест"/"test" words so DNM's internal filter does not set is_test=1
 *   and block conversion of the interest into a dealer Lead (status=2).
 */
export function sanitizeDnmName(rawName?: string): string {
  if (!rawName) return "Не указано";
  const cleaned = rawName
    .split(/\s+/)
    .filter((word) => !/^(тест|тестовый|тестовая|тестовое|test|testing)$/i.test(word.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, "")))
    .join(" ")
    .trim();
  return cleaned || "Не указано";
}

export function formatDnmFormTitle(formType: string): string {
  if (!formType) return "Заявка с лендинга";
  return FORM_TYPE_LABELS[formType] || formType;
}

export interface DnmBuildParams {
  name?: string;
  phone: string;
  formType: string;
  carTitle?: string;
  carId?: string;
  extraFields?: Record<string, string>;
  utm?: Record<string, string>;
  pageUrl?: string;
  sessionId?: string;
  timestamp?: Date;
}

export interface DnmLeadPayload {
  type: "lead";
  distributor_id: number;
  brand_id: number;
  model_id?: number;
  dealer_code: string;
  channel_id: number;
  first_name: string;
  phone: string;
  may_process_personal_data: 1;
  client_confirm_communication: 1;
  title_form: string;
  link_form: string;
  comment: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  site_id?: string;
}

export function formatMoscowDateTime(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Europe/Moscow",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
    return `${get("day")}.${get("month")}.${get("year")} ${get("hour")}:${get("minute")}`;
  } catch {
    return date.toISOString();
  }
}

export function buildDnmComment(params: DnmBuildParams): string {
  const lines: string[] = [];
  const formTitle = formatDnmFormTitle(params.formType);
  lines.push(`Форма: ${formTitle}`);

  if (params.carTitle && params.carTitle !== "Не указан") {
    lines.push(`Интересующий авто / параметры: ${params.carTitle}`);
  }

  if (params.carId && params.carId !== "Не указан") {
    lines.push(`Код / ID авто: ${params.carId}`);
  }

  if (params.extraFields) {
    for (const [key, val] of Object.entries(params.extraFields)) {
      if (val && String(val).trim() !== "") {
        lines.push(`${key}: ${String(val).trim()}`);
      }
    }
  }

  if (params.pageUrl) {
    lines.push(`Страница заявки: ${params.pageUrl}`);
  }

  lines.push(`Дата, время лида: ${formatMoscowDateTime(params.timestamp || new Date())}`);

  return lines.join("\n");
}

export function buildDnmPayload(params: DnmBuildParams): DnmLeadPayload {
  const utm = params.utm || {};
  const modelSource = [
    params.carTitle,
    params.extraFields?.["Модель"],
    params.extraFields?.["Интересующий автомобиль"],
  ]
    .filter(Boolean)
    .join(" ");

  const modelId = resolveDnmModelId(modelSource);
  const pageUrl =
    params.pageUrl ||
    (typeof window !== "undefined" ? window.location.href : "https://sale.pragmatika-changanauto.ru/");

  const sessionId =
    params.sessionId !== undefined
      ? params.sessionId
      : typeof window !== "undefined"
      ? getCalltouchSessionId()
      : "";

  const payload: DnmLeadPayload = {
    type: "lead",
    distributor_id: DNM_DISTRIBUTOR_ID,
    brand_id: DNM_BRAND_ID,
    ...(modelId ? { model_id: modelId } : {}),
    dealer_code: DNM_DEALER_CODE,
    channel_id: DNM_CHANNEL_ID,
    first_name: sanitizeDnmName(params.name),
    phone: formatDnmPhone(params.phone),
    may_process_personal_data: 1,
    client_confirm_communication: 1,
    title_form: formatDnmFormTitle(params.formType),
    link_form: pageUrl,
    comment: buildDnmComment({ ...params, pageUrl }),
    utm_source: utm.utm_source || "<не указано>",
    utm_medium: utm.utm_medium || "<не указано>",
    utm_campaign: utm.utm_campaign || "<не указано>",
    utm_content: utm.utm_content || "<не указано>",
    utm_term: utm.utm_term || "<не указано>",
    ...(sessionId ? { site_id: String(sessionId) } : {}),
  };

  return payload;
}

interface QueuedDnmItem {
  id: string;
  payload: DnmLeadPayload;
  attempts: number;
  createdAt: string;
}

function readDnmQueue(): QueuedDnmItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DNM_QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDnmQueue(items: QueuedDnmItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DNM_QUEUE_STORAGE_KEY, JSON.stringify(items.slice(-50)));
  } catch {
    // ignore storage quota errors
  }
}

export function enqueueDnmPayload(payload: DnmLeadPayload): void {
  const queue = readDnmQueue();
  queue.push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    payload,
    attempts: 1,
    createdAt: new Date().toISOString(),
  });
  writeDnmQueue(queue);
}

async function postToDnmProxy(payload: DnmLeadPayload): Promise<boolean> {
  try {
    const response = await fetch("/dnm.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return false;
    const data = await response.json().catch(() => null);
    return Boolean(data && (data.ok || data.id || data.queued));
  } catch {
    return false;
  }
}

export async function sendToDnm(params: DnmBuildParams): Promise<boolean> {
  const payload = buildDnmPayload(params);
  const sent = await postToDnmProxy(payload);
  if (!sent) {
    enqueueDnmPayload(payload);
  }
  return sent;
}

let isFlushing = false;

/**
 * Retries any failed DNM submissions stored in the client queue
 * and triggers server-side queue flush on /dnm.php.
 */
export async function flushDnmQueue(): Promise<void> {
  if (typeof window === "undefined" || isFlushing) return;
  const queue = readDnmQueue();
  if (queue.length === 0) return;

  isFlushing = true;
  try {
    const remaining: QueuedDnmItem[] = [];
    for (const item of queue) {
      const ok = await postToDnmProxy(item.payload);
      if (!ok && item.attempts < 10) {
        remaining.push({ ...item, attempts: item.attempts + 1 });
      }
    }
    writeDnmQueue(remaining);
  } finally {
    isFlushing = false;
  }
}
