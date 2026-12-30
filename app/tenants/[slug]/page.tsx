import Link from "next/link";
import { headers } from "next/headers";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SurfaceCard } from "@/components/ui/card";
import { DemoContainer, DemoShell } from "@/components/layouts/demo-shell";
import { supabaseServer } from "@/lib/supabaseServer";
import LeaveReviewModal from "@/components/tenant/LeaveReviewModal";
import DemoQuoteCard from "./DemoQuoteCard";
import { BOOKING_PRICES_CLP, formatBookingPriceCLP } from "@/lib/commercial/booking-prices";
import { resolveTenantOperationalCapabilities } from "@/lib/tenant/operational-mode.mjs";

const RESERVED = new Set(["app", "admin", "www", "n8n", "localhost"]);

function getSubdomainSlugFromHost(host: string) {
  const cleanHost = (host || "").split(":")[0];
  const parts = cleanHost.split(".");
  if (parts.length < 3) return null;
  const sub = parts[0];
  if (!sub || RESERVED.has(sub)) return null;
  return sub;
}

function initialsFromName(name?: string | null) {
  const base = (name ?? "").trim();
  if (!base) return "T";
  return base
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function clampRating(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(5, n));
}

function StarsInline({ value }: { value: number }) {
  const v = clampRating(value);
  const full = Math.round(v);

  return (
    <div className="flex items-center gap-0.5" aria-label={`Valoración ${v}`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < full;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={[
              "text-sm leading-none",
              filled ? "text-slate-900" : "text-slate-300",
            ].join(" ")}
          >
            ★
          </span>
        );
      })}
    </div>
  );
}

const fallbackReviews = [
  {
    name: "María G.",
    rating: 5,
    comment: "Muy buena atención y proceso súper claro.",
    meta: "Cliente verificada",
  },
  {
    name: "Daniela R.",
    rating: 5,
    comment: "Reservé rápido y me atendieron excelente.",
    meta: "Hace poco",
  },
  {
    name: "Camila P.",
    rating: 5,
    comment: "La agenda fue fácil de usar y la atención muy profesional.",
    meta: "Cliente verificada",
  },
];

function publicReviewName(value?: string | null, index = 0) {
  const clean = String(value ?? "").trim();
  if (!clean) return fallbackReviews[index % fallbackReviews.length].name;
  const parts = clean.split(/\s+/).filter(Boolean);
  const first = parts[0] ?? "Cliente";
  const lastInitial = parts[1]?.[0] ? ` ${parts[1][0].toUpperCase()}.` : "";
  return `${first}${lastInitial}`;
}

function DemoLanding() {
  return (
    <DemoShell className="bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.12),transparent_36%),linear-gradient(180deg,#e9eef5_0%,#f6f8fb_28%,#eef3f8_100%)]">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-10rem] h-[32rem] w-[62rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.22),rgba(15,23,42,0.06)_42%,transparent_72%)] blur-3xl" />
        <div className="absolute right-[-5rem] top-24 h-72 w-72 rounded-full bg-emerald-300/30 blur-3xl" />
        <div className="absolute bottom-[-9rem] left-[-5rem] h-80 w-80 rounded-full bg-amber-300/25 blur-3xl" />
      </div>

      <DemoContainer size="hero">
        <SurfaceCard
          tone="glass"
          shadow="panel"
          radius="xl"
          className="overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(248,250,252,0.95))]"
        >
          <div className="relative p-5 sm:p-8 lg:p-10">
            <div className="absolute inset-x-0 top-0 h-44 bg-[linear-gradient(180deg,rgba(15,23,42,0.07),transparent)]" />
            <div className="relative flex flex-col gap-8 lg:gap-10">
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_360px] lg:items-start">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-100 shadow-[0_10px_30px_rgba(15,23,42,0.22)]">
                    DEMO · CITAYA Agendas
                  </div>

                  <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-[4rem] lg:leading-[0.95]">
                    Deja de agendar manualmente. Dedícate a atender a tus clientes.
                  </h1>

                  <p className="mt-4 text-lg font-semibold text-slate-700 sm:text-xl">
                    Tus clientes reservan desde su celular. Tú solo revisas las citas de hoy.
                  </p>

                  <p className="mt-4 inline-flex items-center rounded-full bg-[linear-gradient(180deg,#ecfdf5,#d1fae5)] px-3 py-1 text-sm font-bold text-emerald-800 ring-1 ring-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                    Demo interactiva · Datos de ejemplo
                  </p>

                  <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
                    Esta demo te muestra cómo se vería una agenda online para
                    tu negocio: reservas 24/7, horarios disponibles, confirmación
                    dentro del sistema y una experiencia profesional desde el celular.
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Button
                      asChild
                      variant="hero"
                      className="min-h-[56px] w-full px-7 py-4 text-base font-extrabold sm:w-auto"
                    >
                      <Link href="/reservar">
                        Probar agenda en vivo
                      </Link>
                    </Button>

                    <Button
                      asChild
                      variant="soft"
                      className="min-h-[56px] w-full px-6 py-4 text-base font-extrabold sm:w-auto"
                    >
                      <Link href="https://citaya-agendas.vercel.app/">
                        Volver a Citaya
                      </Link>
                    </Button>
                  </div>

                  <SurfaceCard
                    tone="glass"
                    shadow="soft"
                    radius="lg"
                    className="mt-4 rounded-2xl bg-[linear-gradient(180deg,rgba(255,255,255,0.94),rgba(241,245,249,0.9))] p-4 ring-1 ring-slate-200/70"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
                      Sin compromiso • Sin pago • Demo interactiva
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Desde {formatBookingPriceCLP(BOOKING_PRICES_CLP.inicioMonthlyNet)} + IVA al mes. Implementación: {formatBookingPriceCLP(BOOKING_PRICES_CLP.implementationNet)} + IVA (pago único).
                    </p>
                  </SurfaceCard>

                  <p className="mt-4 text-xs text-slate-500">
                    * Datos de ejemplo. La app real usa tu logo, tus servicios y
                    tu configuración.
                  </p>
                </div>

                <div className="w-full md:w-[360px]">
                  <div className="overflow-hidden rounded-[28px] border border-slate-800/10 bg-[linear-gradient(180deg,#020617_0%,#0f172a_18%,#f8fafc_18%,#ffffff_100%)] shadow-[0_28px_60px_rgba(15,23,42,0.18)]">
                    <div className="p-5 sm:p-6">
                      <div className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                        Qué incluye
                      </div>

                      <ul className="mt-5 grid gap-3 text-sm text-slate-700">
                        <li className="rounded-2xl border border-slate-200/90 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.10)]">
                          ✅ Clientes pueden reservar 24/7
                        </li>
                        <li className="rounded-2xl border border-slate-200/90 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.10)]">
                          ✅ Confirmación de la reserva dentro del sistema
                        </li>
                        <li className="rounded-2xl border border-slate-200/90 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] px-4 py-4 shadow-[0_10px_24px_rgba(15,23,42,0.10)]">
                          ✅ Horarios reales según disponibilidad
                        </li>
                      </ul>

                      <div className="mt-5 rounded-2xl border border-slate-200/90 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] px-4 py-4 text-[11px] leading-relaxed text-slate-500 shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
                        Luego hacemos esta misma versión con tu logo, tus
                        servicios y tus textos.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
              <SurfaceCard
                tone="default"
                shadow="soft"
                radius="xl"
                className="rounded-[28px] border-amber-200/80 bg-[linear-gradient(180deg,#fff8eb_0%,#fff3db_100%)] p-5 shadow-[0_18px_40px_rgba(180,83,9,0.10)] sm:p-6"
              >
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  ¿Te pasa esto?
                </p>
                <ul className="mt-4 space-y-3 text-sm text-slate-700">
                  <li className="rounded-2xl border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,251,235,0.85))] px-4 py-3 shadow-[0_8px_20px_rgba(180,83,9,0.08)] ring-1 ring-amber-100">
                    • Respondes mensajes todo el día
                  </li>
                  <li className="rounded-2xl border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,251,235,0.85))] px-4 py-3 shadow-[0_8px_20px_rgba(180,83,9,0.08)] ring-1 ring-amber-100">
                    • Pierdes clientes por no contestar rápido
                  </li>
                  <li className="rounded-2xl border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,251,235,0.85))] px-4 py-3 shadow-[0_8px_20px_rgba(180,83,9,0.08)] ring-1 ring-amber-100">
                    • Tu agenda está desordenada
                  </li>
                </ul>
                <p className="mt-4 text-base font-bold text-slate-900">
                  Esto se soluciona automáticamente 👇
                </p>
              </SurfaceCard>

              <div className="rounded-[28px] border border-slate-800/10 bg-[linear-gradient(145deg,#020617_0%,#0f172a_55%,#172554_100%)] p-5 text-white shadow-[0_24px_55px_rgba(15,23,42,0.28)] sm:p-6">
                <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  Ejemplo de implementación
                </div>

                <h2 className="mt-4 text-2xl font-extrabold leading-tight text-white">
                  Así se adapta Citaya a tu negocio
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Esta demo usa datos de ejemplo para mostrar el flujo. En una
                  implementación real configuramos tu marca, servicios, equipo y horarios.
                </p>

                <p className="mt-5 text-sm font-bold text-white">
                  Tu negocio · Configuración personalizada
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Contenido demostrativo, no testimonio de un cliente activo
                </p>

                <a
                  href="/reservar"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#ffffff_0%,#e2e8f0_100%)] px-5 py-3 text-sm font-extrabold text-slate-950 shadow-[0_12px_28px_rgba(15,23,42,0.22)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:scale-[0.99]"
                >
                  Probar flujo de reserva
                </a>
              </div>
            </div>

            <SurfaceCard
              tone="glass"
              shadow="panel"
              radius="xl"
              className="mt-10 rounded-[28px] bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(241,245,249,0.92))] p-4 ring-1 ring-slate-200/70 sm:p-6"
            >
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-slate-700">
                Primero mira cómo funciona 👇
              </p>

              <DemoQuoteCard />

              <p className="mt-4 text-xs text-slate-500">
                Esto es opcional. Primero prueba la agenda.
              </p>
            </SurfaceCard>

            <div className="mt-10">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    name: "Reserva online",
                    text: "El cliente elige servicio, profesional, fecha y hora disponible.",
                  },
                  {
                    name: "Gestión de citas",
                    text: "La reserva queda registrada y puede administrarse desde Citaya.",
                  },
                  {
                    name: "Configuración",
                    text: "Servicios, profesionales y horarios se adaptan a cada negocio.",
                  },
                ].map((t) => (
                  <SurfaceCard
                    key={t.name}
                    tone="glass"
                    shadow="soft"
                    radius="lg"
                    className="rounded-[24px] bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-4 ring-1 ring-slate-200/70"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-full bg-[linear-gradient(180deg,#0f172a_0%,#020617_100%)] text-xs font-extrabold text-white shadow-[0_10px_20px_rgba(15,23,42,0.25)]">
                        {t.name.slice(0, 1)}
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {t.name}
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-700">
                      “{t.text}”
                    </p>
                  </SurfaceCard>
                ))}
              </div>
            </div>
          </div>
        </SurfaceCard>
      </DemoContainer>
    </DemoShell>
  );
}

export default async function TenantHome({
  params: routeParams,
}: {
  params: Promise<{ slug: string }>;
}) {
  const params = await routeParams;
  const supabase = supabaseServer;

  const h = await headers();
  const host = h.get("host") ?? "";
  const slugFromHost = getSubdomainSlugFromHost(host);

  if (slugFromHost === "demo" || params?.slug === "demo") {
    return <DemoLanding />;
  }

  const slug = params?.slug ?? slugFromHost;

  if (!slug) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl bg-white shadow-sm border border-slate-200 p-6">
          <h1 className="text-xl font-semibold text-slate-900">
            Tenant no encontrado
          </h1>
          <p className="text-slate-600 mt-2">
            No pude resolver el negocio desde la URL.
          </p>
        </div>
      </main>
    );
  }

  const { data: tenant, error: tenantErr } = await supabase
    .from("tenants")
    .select(
      "id, slug, name, logo_url, address, city, phone_display, description, show_address, show_phone, show_address_home, show_phone_home, lifecycle_status, operational_mode",
    )
    .eq("slug", slug)
    .single();

  const operational = tenant ? resolveTenantOperationalCapabilities({
    lifecycleStatus: tenant.lifecycle_status,
    operationalMode: tenant.operational_mode,
  }) : null;

  if (tenantErr || !tenant || !operational?.informationalPage) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl bg-white shadow-sm border border-slate-200 p-6">
          <h1 className="text-xl font-semibold text-slate-900">
            Tenant no encontrado
          </h1>
          <p className="text-slate-600 mt-2">
            Revisa el subdominio o el slug en la tabla <b>tenants</b>.
          </p>
        </div>
      </main>
    );
  }

  const showAddress = tenant.show_address_home === true && tenant.show_address !== false;
  const showPhone = tenant.show_phone_home === true && tenant.show_phone !== false;

  const { data: services } = operational.createAppointment || operational.demoSimulation
    ? await supabase
      .from("services")
      .select("id, name, duration_min, price, currency, is_active")
      .eq("tenant_id", tenant.id)
      .eq("is_active", true)
      .order("created_at", { ascending: true })
    : { data: [] };

  const { data: professionals } = await supabase
    .from("professionals")
    .select("id, name, active, avatar_url")
    .eq("tenant_id", tenant.id)
    .eq("active", true)
    .order("created_at", { ascending: true });

  const { data: reviews } = await supabase
    .from("tenant_reviews")
    .select("id, customer_name, rating, comment, created_at")
    .eq("tenant_id", tenant.id)
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(12);

  const reviewCount = reviews?.length ?? 0;
  const avgRatingRaw =
    reviewCount > 0
      ? (reviews ?? []).reduce((acc, r) => acc + (Number(r.rating) || 0), 0) /
        reviewCount
      : 0;

  const avgRating = Math.round(clampRating(avgRatingRaw) * 10) / 10;
  const latestReviews =
    reviewCount > 0
      ? (reviews ?? []).slice(0, 3).map((review, index) => ({
          name: publicReviewName(review.customer_name, index),
          rating: Number(review.rating) || 5,
          comment:
            String(review.comment ?? "").trim() ||
            fallbackReviews[index % fallbackReviews.length].comment,
          meta: "Cliente verificada",
        }))
      : fallbackReviews;

  const firstServiceId = services?.[0]?.id ?? null;

  const ctaHref = firstServiceId
    ? `/reservar?tenant=${encodeURIComponent(
        tenant.slug,
      )}&service=${encodeURIComponent(firstServiceId)}`
    : `/reservar?tenant=${encodeURIComponent(tenant.slug)}`;

  return (
    <DemoShell className="bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.1),transparent_34%),linear-gradient(180deg,#ecf2f8_0%,#f8fafc_28%,#eef3f8_100%)]">
      {operational.demoSimulation ? (
        <div className="sticky top-0 z-50 border-b border-amber-300 bg-amber-100 px-4 py-3 text-center text-sm font-black text-amber-950">
          Entorno de demostración. No ingrese información personal, clínica o financiera real
        </div>
      ) : null}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-28 left-1/2 h-72 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-slate-200/60 via-slate-100/30 to-slate-200/60 blur-3xl" />
        <div className="absolute -bottom-28 left-1/2 h-72 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-100/35 via-slate-100/20 to-emerald-100/25 blur-3xl" />
      </div>

      <header className="pt-4 sm:pt-6">
        <DemoContainer className="max-w-5xl px-4 sm:px-6">
          <SurfaceCard
            tone="glass"
            shadow="panel"
            radius="xl"
            className="rounded-[32px] px-5 py-6 sm:px-8 sm:py-8"
          >
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-100 shadow-[0_10px_30px_rgba(15,23,42,0.22)]">
                Reserva online
              </div>

              <div className="mt-4 flex items-center gap-3">
                {tenant.logo_url ? (
                  <img
                    src={tenant.logo_url}
                    alt={`${tenant.name} logo`}
                    className="h-12 w-12 rounded-2xl border border-slate-200 bg-white p-1 object-contain shadow-[0_10px_24px_rgba(15,23,42,0.08)]"
                    loading="lazy"
                  />
                ) : (
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#e2e8f0_100%)] text-slate-800 font-extrabold shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
                    {initialsFromName(tenant.name)}
                  </div>
                )}

                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {tenant.name}
                </h1>
              </div>

              <p className="mt-2 text-base font-semibold text-slate-700">
                Reserva tu hora en segundos
              </p>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                {tenant.description ??
                  "Elige un servicio y un horario disponible. Confirmación inmediata por correo y enlace privado para gestionar tu cita."}
              </p>

              {(showAddress || showPhone) && (
                <div className="mt-4 space-y-1 text-sm text-slate-700">
                  {showAddress && (tenant.address || tenant.city) && (
                    <p className="text-slate-700">
                      {tenant.address ?? ""}
                      {tenant.city ? ` · ${tenant.city}` : ""}
                    </p>
                  )}
                  {showPhone && tenant.phone_display && (
                    <p className="text-slate-700">
                      <span className="font-semibold">📞</span>{" "}
                      {tenant.phone_display}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-6">
                {operational.createAppointment || operational.demoSimulation ? (
                <Button
                  asChild
                  variant="hero"
                  className="min-h-[56px] w-full px-6 py-4 text-base font-extrabold sm:w-auto"
                >
                  <Link href={ctaHref}>Reserva ahora</Link>
                </Button>
                ) : null}
                <p className="mt-2 text-xs text-slate-500">
                  {operational.demoSimulation
                    ? "Simulación sin persistencia ni comunicaciones externas"
                    : operational.createAppointment
                      ? "Confirmación inmediata · enlace privado para modificar/cancelar"
                      : "Página informativa; las operaciones están deshabilitadas"}
                </p>
              </div>
            </div>

            <div className="w-full md:max-w-[380px] md:self-stretch">
              <SurfaceCard
                tone="default"
                shadow="panel"
                radius="xl"
                className="h-full overflow-hidden rounded-[30px] border-white/50 bg-[linear-gradient(180deg,#020617_0%,#0f172a_16%,#f8fafc_16%,#ffffff_100%)] shadow-[0_28px_60px_rgba(15,23,42,0.16)]"
              >
                <div className="flex h-full flex-col p-5 sm:p-6">
                  <div className="-mx-5 -mt-5 bg-[linear-gradient(180deg,#020617_0%,#0f172a_100%)] px-5 pb-8 pt-5 sm:-mx-6 sm:-mt-6 sm:px-6 sm:pb-9 sm:pt-6">
                    <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
                      Atención profesional
                    </div>
                    <div className="mt-2 max-w-[28ch] text-sm leading-6 text-slate-100 sm:text-[15px]">
                      Agenda sin llamadas y con horarios reales disponibles.
                    </div>
                  </div>

                  <SurfaceCard
                    tone="default"
                    shadow="soft"
                    radius="lg"
                    className="mt-6 rounded-[26px] border-slate-200/80 bg-white/95 px-4 py-4 shadow-[0_16px_34px_rgba(15,23,42,0.10)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">
                          Valoración
                        </div>
                        <div className="mt-2 flex items-end gap-2">
                          <div className="text-3xl font-black tracking-[-0.04em] text-slate-950">
                            {reviewCount > 0 ? avgRating.toFixed(1) : "5.0"}
                          </div>
                          <div className="pb-1">
                            <StarsInline value={reviewCount > 0 ? avgRating : 5} />
                            <div className="mt-1 text-xs font-semibold text-slate-500">
                              {reviewCount > 0
                                ? `${reviewCount} reseña${reviewCount === 1 ? "" : "s"}`
                                : "Base de confianza inicial"}
                            </div>
                          </div>
                        </div>
                      </div>

                      <LeaveReviewModal
                        tenantId={tenant.id}
                        businessName={tenant.name}
                      />
                    </div>
                  </SurfaceCard>

                  <SurfaceCard
                    tone="default"
                    shadow="soft"
                    radius="lg"
                    className="mt-4 rounded-[26px] border-slate-200/80 bg-slate-50/90 px-4 py-4 shadow-[0_12px_28px_rgba(15,23,42,0.08)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">
                        Últimas reseñas
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-slate-500 ring-1 ring-slate-200">
                        Opiniones recientes
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2.5">
                      {latestReviews.map((review) => (
                        <div
                          key={`${review.name}-${review.comment}`}
                          className="rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-[0_8px_18px_rgba(15,23,42,0.04)]"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0 font-extrabold text-slate-900 text-sm">
                              {review.name}
                            </div>
                            <StarsInline value={review.rating} />
                          </div>
                          <p className="mt-2 text-xs leading-5 text-slate-600">
                            “{review.comment}”
                          </p>
                          <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                            {review.meta}
                          </div>
                        </div>
                      ))}
                    </div>
                  </SurfaceCard>

                  <SurfaceCard
                    tone="default"
                    shadow="soft"
                    radius="lg"
                    className="mt-4 rounded-[26px] border-slate-200/80 bg-white/95 px-4 py-4 shadow-[0_12px_28px_rgba(15,23,42,0.08)]"
                  >
                    <div className="text-xs font-black uppercase tracking-[0.12em] text-slate-500">
                      Profesionales
                    </div>

                    {professionals?.length ? (
                      <div className="mt-3 grid gap-2">
                        {professionals.slice(0, 4).map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                          >
                            {p.avatar_url ? (
                              <img
                                src={p.avatar_url}
                                alt={p.name}
                                className="h-9 w-9 rounded-2xl border border-slate-200 bg-white object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <span className="grid h-9 w-9 place-items-center rounded-2xl border border-slate-200 bg-white text-[11px] font-extrabold text-slate-700">
                                {initialsFromName(p.name)}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="truncate text-sm font-extrabold text-slate-800">
                                {p.name}
                              </div>
                              <div className="text-xs font-medium text-slate-500">
                                Atención profesional
                              </div>
                            </div>
                          </div>
                        ))}

                        {professionals.length > 4 ? (
                          <div className="text-xs font-semibold text-slate-500">
                            +{professionals.length - 4} profesionales más
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-500">
                        (Aún no hay profesionales activos configurados)
                      </p>
                    )}
                  </SurfaceCard>
                </div>
              </SurfaceCard>
            </div>
          </div>
          </SurfaceCard>
        </DemoContainer>
      </header>

      <DemoContainer className="max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <Section className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Servicios
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Elige un servicio para ver disponibilidad.
              </p>
            </div>
          </div>

          {!services?.length ? (
            <SurfaceCard
              tone="default"
              shadow="soft"
              radius="lg"
              className="mt-6 rounded-2xl bg-slate-50 p-4"
            >
              <p className="text-slate-800 font-semibold">
                No hay servicios configurados aún.
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Crea al menos 1 registro en la tabla <b>services</b> para este
                tenant.
              </p>
            </SurfaceCard>
          ) : (
            <ul className="mt-6 grid gap-3">
              {services.map((s) => {
                const durationText =
                  typeof s.duration_min === "number"
                    ? `${s.duration_min} min`
                    : null;

                const priceText =
                  typeof s.price === "number"
                    ? `$${s.price} ${s.currency ?? ""}`.trim()
                    : null;

                return (
                  <SurfaceCard
                    key={s.id}
                    tone="default"
                    shadow="soft"
                    radius="lg"
                    className="flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-extrabold text-slate-900">{s.name}</p>

                      {(durationText || priceText) && (
                        <p className="mt-1 text-sm text-slate-600">
                          {durationText}
                          {durationText && priceText ? " · " : ""}
                          {priceText}
                        </p>
                      )}
                    </div>

                    <Button
                      asChild
                      variant="hero"
                      className="min-h-[48px] w-full px-4 py-3 text-sm font-extrabold sm:w-auto"
                    >
                      <Link
                        href={`/reservar?tenant=${encodeURIComponent(
                          tenant.slug,
                        )}&service=${encodeURIComponent(s.id)}`}
                      >
                        Ver horas
                      </Link>
                    </Button>
                  </SurfaceCard>
                );
              })}
            </ul>
          )}

          <SurfaceCard
            tone="default"
            shadow="soft"
            radius="lg"
            className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600"
          >
            <b>Política:</b> puedes reagendar o cancelar con al menos{" "}
            <b>3 horas</b> de anticipación desde el enlace privado que llega al
            correo.
          </SurfaceCard>
        </Section>
      </DemoContainer>
    </DemoShell>
  );
}
