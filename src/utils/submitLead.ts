import { getStoredUtmParams, persistUtmParams, sendToCalltouch } from "../components/calltouch";
import { sendToDnm } from "./dnm";

export interface SubmitApplicationParams {
  name?: string;
  phone: string;
  formType: string;
  subject: string;
  calltouchSubject?: string;
  calltouchComment?: string;
  calltouchTags?: string;
  carTitle?: string;
  carId?: string;
  extraFields?: Record<string, string>;
}

export async function submitApplication(params: SubmitApplicationParams): Promise<boolean> {
  const {
    name = "",
    phone,
    formType,
    subject,
    calltouchSubject,
    calltouchComment,
    calltouchTags,
    carTitle = "",
    carId = "",
    extraFields = {},
  } = params;

  persistUtmParams();
  const utm = getStoredUtmParams();
  const pageUrl = typeof window !== "undefined" ? window.location.href : "https://sale.pragmatika-changanauto.ru/";

  // Save backup record locally
  try {
    const stored = JSON.parse(localStorage.getItem("changan_leads") || "[]");
    stored.push({
      name: name || "Не указано",
      phone,
      formType,
      carTitle,
      carId,
      ...extraFields,
      ...utm,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem("changan_leads", JSON.stringify(stored));
  } catch {
    // ignore storage errors
  }

  // 1. Calltouch Requests API (site_id 62069) for lead log & analytics attribution
  // (Auto-callback is disabled in Calltouch 62069; DNM handles the single callback)
  const calltouchPromise = sendToCalltouch({
    fio: name || "Не указано",
    phone,
    subject: calltouchSubject || subject,
    comment:
      calltouchComment ||
      [
        `Форма: ${formType}`,
        carTitle ? `Авто: ${carTitle}` : "",
        carId ? `ID: ${carId}` : "",
      ]
        .filter(Boolean)
        .join(" | "),
    tags: calltouchTags || ["changan_kupchino", formType].filter(Boolean).join(","),
  });

  // 2. Web3Forms email notification backup
  const web3FormsPromise = (async (): Promise<boolean> => {
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "5cc58f38-0192-4892-9491-bc506437ed33",
          subject,
          from_name: "Сайт Changan Купчино",
          "Тип формы": formType,
          "Имя клиента": name || "Не указано",
          "Телефон клиента": phone,
          ...(carTitle ? { "Интересующий автомобиль": carTitle } : {}),
          ...(carId ? { "ID автомобиля": carId } : {}),
          ...extraFields,
          ...(utm.utm_source ? { "UTM Source": utm.utm_source } : {}),
          ...(utm.utm_medium ? { "UTM Medium": utm.utm_medium } : {}),
          ...(utm.utm_campaign ? { "UTM Campaign": utm.utm_campaign } : {}),
          ...(utm.utm_content ? { "UTM Content": utm.utm_content } : {}),
          ...(utm.utm_term ? { "UTM Term": utm.utm_term } : {}),
          "Страница заявки": pageUrl,
        }),
      });
      return response.ok || response.status === 200;
    } catch {
      return false;
    }
  })();

  // 3. Changan DNM Portal submission (via /dnm.php proxy + retry queue)
  const dnmPromise = sendToDnm({
    name,
    phone,
    formType,
    carTitle,
    carId,
    extraFields,
    utm,
    pageUrl,
  });

  const [ctResult, w3Result, dnmResult] = await Promise.all([
    calltouchPromise,
    web3FormsPromise,
    dnmPromise,
  ]);

  const delivered = dnmResult || ctResult || w3Result;

  if (delivered) {
    if (typeof window !== "undefined" && window.ym) {
      try {
        window.ym(108557355, "reachGoal", "forma");
      } catch {
        // ignore analytics error
      }
    }
    return true;
  }

  return false;
}
