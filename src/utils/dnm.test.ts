import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveDnmModelId,
  formatDnmPhone,
  sanitizeDnmName,
  buildDnmPayload,
  DNM_DEALER_CODE,
} from "./dnm";

test("resolveDnmModelId maps all Changan catalog and feed models to official DNM model_id", () => {
  assert.equal(resolveDnmModelId("Changan UNI-S"), 23358);
  assert.equal(resolveDnmModelId("Changan CS35 Max"), 24265);
  assert.equal(resolveDnmModelId("Changan CS35 Plus"), 22272);
  assert.equal(resolveDnmModelId("Changan Hunter Plus"), 22282);
  assert.equal(resolveDnmModelId("Changan CS75 Pro"), 24295);
  assert.equal(resolveDnmModelId("Changan Star Truck Plus"), 22817);
  assert.equal(resolveDnmModelId("Changan CS75 Plus"), 18759);
  assert.equal(resolveDnmModelId("Changan CS55 Plus"), 21768);
  assert.equal(resolveDnmModelId("Changan UNI-K iDD"), 22947);
  assert.equal(resolveDnmModelId("Changan UNI-K"), 21290);
  assert.equal(resolveDnmModelId("Changan UNI-V"), 21912);
  assert.equal(resolveDnmModelId("Changan UNI-T"), 22280);
  assert.equal(resolveDnmModelId("Changan ALSVIN"), 22271);
  assert.equal(resolveDnmModelId("Changan LAMORE"), 22741);
  assert.equal(resolveDnmModelId("Оценка Трейд-ин без модели"), undefined);
});

test("formatDnmPhone normalizes Russian phones to +79XXXXXXXXX", () => {
  assert.equal(formatDnmPhone("+7 (921) 945-68-34"), "+79219456834");
  assert.equal(formatDnmPhone("8 (999) 123-45-67"), "+79991234567");
  assert.equal(formatDnmPhone("9112223344"), "+79112223344");
});

test("sanitizeDnmName defaults to 'Не указано' and strips accidental 'Тест' words", () => {
  assert.equal(sanitizeDnmName(""), "Не указано");
  assert.equal(sanitizeDnmName(undefined), "Не указано");
  assert.equal(sanitizeDnmName("Тест"), "Не указано");
  assert.equal(sanitizeDnmName("Тест Станислав"), "Станислав");
  assert.equal(sanitizeDnmName("Александр"), "Александр");
});

test("buildDnmPayload constructs complete DNM request with all form extraFields and UTM fallbacks", () => {
  const payload = buildDnmPayload({
    name: "Алексей",
    phone: "+7 (921) 555-44-33",
    formType: "calculator",
    carTitle: "Changan UNI-S",
    extraFields: {
      "Стоимость автомобиля": "2 500 000 ₽",
      "Первоначальный взнос": "500 000 ₽ (20%)",
      "Срок кредита": "60 мес.",
      "Ежемесячный платёж": "33 342 ₽ / мес.",
    },
    utm: {
      utm_source: "yandex",
      utm_medium: "cpc",
    },
    pageUrl: "https://sale.pragmatika-changanauto.ru/",
    sessionId: "ct_session_98765",
  });

  assert.equal(payload.dealer_code, DNM_DEALER_CODE);
  assert.equal(payload.distributor_id, 3);
  assert.equal(payload.brand_id, 140);
  assert.equal(payload.channel_id, 2);
  assert.equal(payload.model_id, 23358);
  assert.equal(payload.first_name, "Алексей");
  assert.equal(payload.phone, "+79215554433");
  assert.equal(payload.may_process_personal_data, 1);
  assert.equal(payload.client_confirm_communication, 1);
  assert.equal(payload.utm_source, "yandex");
  assert.equal(payload.utm_medium, "cpc");
  assert.equal(payload.utm_campaign, "<не указано>");
  assert.equal(payload.utm_content, "<не указано>");
  assert.equal(payload.utm_term, "<не указано>");
  assert.equal(payload.site_id, "ct_session_98765");
  assert.match(payload.comment, /Форма: Кредитный калькулятор/);
  assert.match(payload.comment, /Стоимость автомобиля: 2 500 000 ₽/);
  assert.match(payload.comment, /Первоначальный взнос: 500 000 ₽ \(20%\)/);
  assert.match(payload.comment, /Ежемесячный платёж: 33 342 ₽ \/ мес\./);
});
