import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const demoLanding = readFileSync("app/tenants/[slug]/page.tsx", "utf8");
const legacyDemoLanding = readFileSync("app/demo/[slug]/page.tsx", "utf8");
const quoteCard = readFileSync("app/tenants/[slug]/DemoQuoteCard.tsx", "utf8");
const approvedPrices = readFileSync("lib/commercial/booking-prices.ts", "utf8");
const marketingPlans = readFileSync("app/(marketing)/components/home/plans-section.tsx", "utf8");
const tenantLayout = readFileSync("app/tenants/[slug]/layout.tsx", "utf8");
const bookingPage = readFileSync("app/reservar/page.tsx", "utf8");

test("public demo does not present unverified active clients or testimonials", () => {
  for (const source of [demoLanding, legacyDemoLanding]) {
    assert.doesNotMatch(source, /Negocios reales ya están usando esto/);
    assert.doesNotMatch(source, /Confirmación automática después de reservar/);
  }

  for (const text of [
    "Fajas Paola — La Serena",
    "Reservé en 30 segundos. Se siente súper pro.",
    "Me llegó la confirmación y pude reagendar sin hablar con nadie.",
    "Así debería funcionar cualquier agenda online.",
  ]) {
    assert.equal(demoLanding.includes(text), false, `unexpected demo social-proof copy: ${text}`);
  }

  assert.match(
    demoLanding,
    /Contenido demostrativo, no testimonio de un cliente activo/,
  );
});

test("approved agenda prices match demo and marketing copy", () => {
  assert.match(approvedPrices, /inicioMonthlyNet: 14990/);
  assert.match(approvedPrices, /profesionalMonthlyNet: 29990/);
  assert.match(approvedPrices, /implementationNet: 49990/);
  assert.match(quoteCard, /BOOKING_PRICES_CLP\.implementationNet/);
  assert.match(quoteCard, /value="inicio"/);
  assert.match(quoteCard, /value="profesional"/);
  for (const key of ["inicioMonthlyNet", "profesionalMonthlyNet", "implementationNet"]) {
    assert.match(quoteCard, new RegExp(`formatBookingPriceCLP\\(BOOKING_PRICES_CLP\\.${key}\\)`));
  }
  assert.match(quoteCard, /Implementación en ambos planes/);
  assert.doesNotMatch(quoteCard, /30\.990|30990/);
  assert.match(demoLanding, /Deja de agendar manualmente/);
  assert.match(demoLanding, /formatBookingPriceCLP\(BOOKING_PRICES_CLP\.implementationNet\)/);
  assert.match(marketingPlans, /BOOKING_PRICES_CLP\.inicioMonthlyNet/);
  assert.match(marketingPlans, /BOOKING_PRICES_CLP\.profesionalMonthlyNet/);
  assert.doesNotMatch(quoteCard, /const BASE_MONTHLY = 29000|IMPLEMENTATION_PRICE = 49900|EXTRA_PER_PRO/);
  assert.doesNotMatch(approvedPrices, /7 días|7 dias/);
});

test("demo copy distinguishes functional reservation flow from external communications", () => {
  assert.match(demoLanding, /Confirmación de la reserva dentro del sistema/);
  assert.match(legacyDemoLanding, /Flujo funcional para probar reservas de demostración/);
  assert.doesNotMatch(legacyDemoLanding, /Sistema probado con reservas reales/);
  assert.doesNotMatch(demoLanding, /confirmación\s+automática/);
  assert.match(demoLanding, /confirmación\s+\n?\s*dentro del sistema/);
  assert.match(bookingPage, /Reserva en pocos pasos • confirmación al finalizar/);
  assert.match(
    bookingPage,
    /La reserva quedará confirmada dentro de la demo y podrás recibir la confirmación por correo\./,
  );
  assert.match(bookingPage, /La confirmación de la reserva puede llegar al correo que indiques/);
  assert.match(bookingPage, /No se realizarán pagos ni se emitirán documentos tributarios reales/);
  assert.match(bookingPage, /un correo propio al que tengas acceso/);
  assert.doesNotMatch(bookingPage, /No se enviarán comunicaciones externas/i);
});

test("demo subdomain uses generic Citaya metadata", () => {
  assert.match(tenantLayout, /slugFromHost === "demo" \|\| params\?\.slug === "demo"/);
  assert.match(tenantLayout, /title: "Demo Citaya \| Agenda online"/);
  assert.match(
    tenantLayout,
    /description: "Demo interactiva de Citaya para probar el flujo de reservas con datos de ejemplo\."/,
  );
});
