// JOXE: ajuste de precios programado.
//
// admin_store.priceUpdate guarda una lista de precios que empieza a regir en
// una fecha (ej. "2026-12-01"). Las citas de días anteriores siguen con el
// precio vigente y las de esa fecha en adelante toman el nuevo. Cuando la fecha
// llega, el panel lo vuelve el precio normal (applyUpdate) y la programación
// desaparece; mientras tanto, todo se resuelve con estas funciones.
//
//   priceUpdate = {
//     from: "2026-12-01",
//     notice: true,              // aviso público en el sitio
//     message: "",               // texto propio del aviso (opcional)
//     services: {
//       s2: { price: 25000, dayPrices: { mar: 18000 } },
//       s6: { name: "Keratina cirugía capilar", price: 120000, note: "desde" },
//     },
//   }
//
// Cada servicio solo lleva lo que cambia. Si trae dayPrices, reemplaza los
// precios por día del servicio (un objeto vacío los quita).
//
// Se carga como script clásico en el navegador (window.JoxePrecios) y con
// `import "../precios.js"` en las funciones del servidor (globalThis).
(function () {
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const DIAS = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
    "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const FIELDS = ["name", "price", "note", "dayPrices"];

  // Pausas de los precios por día: entre `desde` y `hasta` (incluidos) esos
  // días de la semana se cobran al precio normal. Los dayPrices del panel no
  // se tocan, así que al terminar la pausa la promo vuelve sola.
  const PAUSAS = [
    // Temporada de fin de año: sin promo de martes en diciembre.
    { desde: "2026-12-01", hasta: "2026-12-31", dias: ["mar"] },
  ];

  // Tarifas de temporada: en esas fechas exactas, esos servicios (por id) se
  // cobran a ese precio, encima de la lista normal, el ajuste programado y los
  // precios por día. También se aplica a las citas que ya estaban agendadas.
  const TEMPORADAS = [
    // Fin de año 2026.
    {
      fechas: ["2026-12-23", "2026-12-24", "2026-12-30", "2026-12-31"],
      precios: { s2: 35000, s9: 40000, s1: 30000 },
    },
  ];

  // Fecha de hoy en Colombia, "YYYY-MM-DD".
  const todayCO = (now = new Date()) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit",
    }).format(now);

  const dayKey = (date) => DIAS[new Date(date + "T12:00:00Z").getUTCDay()];

  // "2026-12-01" → "1 de diciembre"
  const fechaLarga = (date) => {
    if (!DATE_RE.test(String(date || ""))) return "";
    const [, m, d] = date.split("-").map(Number);
    return `${d} de ${MESES[m - 1]}`;
  };

  // El precio de ese día de la semana está en pausa en esa fecha.
  const pausado = (date, dia) =>
    PAUSAS.some((p) => date >= p.desde && date <= p.hasta && p.dias.includes(dia));

  // El servicio sin los precios por día que estén en pausa en esa fecha (por
  // defecto hoy). Para las vistas que muestran "Martes $18.000" sin fecha de cita.
  const sinPausas = (svc, date = todayCO()) => {
    if (!svc?.dayPrices) return svc;
    const dp = Object.fromEntries(
      Object.entries(svc.dayPrices).filter(([dia]) => !pausado(date, dia))
    );
    return Object.keys(dp).length === Object.keys(svc.dayPrices).length ? svc : { ...svc, dayPrices: dp };
  };

  const temporadaEn = (date) => TEMPORADAS.find((t) => t.fechas.includes(String(date || "")));

  // Precio de temporada de un servicio en esa fecha, o null si no aplica.
  const precioTemporada = (svc, date) => {
    const t = svc && !svc.quote ? temporadaEn(date) : null;
    const p = t ? Number(t.precios[svc.id]) : 0;
    return p > 0 ? p : null;
  };

  // Temporadas que todavía tienen fechas por venir (incluida hoy), con solo
  // esas fechas. Para los avisos públicos.
  const temporadasProximas = (today = todayCO()) =>
    TEMPORADAS
      .map((t) => ({ ...t, fechas: t.fechas.filter((f) => f >= today).sort() }))
      .filter((t) => t.fechas.length);

  // ["2026-12-23", "2026-12-24", "2026-12-30"] → "23, 24 y 30 de diciembre"
  const fechasLargas = (fechas) => {
    const porMes = [];
    for (const f of fechas) {
      const [, m, d] = f.split("-").map(Number);
      const ult = porMes[porMes.length - 1];
      if (ult && ult.m === m) ult.dias.push(d); else porMes.push({ m, dias: [d] });
    }
    const lista = (xs) => xs.length > 1 ? `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}` : String(xs[0] ?? "");
    return lista(porMes.map(({ m, dias }) => `${lista(dias)} de ${MESES[m - 1]}`));
  };

  // Precio que se propone al cobrar una cita ya agendada: el de temporada si
  // la fecha cae en una, si no el que quedó guardado al reservar.
  const precioCobro = (appt, services) => {
    const svc = (services || []).find((s) => s.name === appt?.service);
    return precioTemporada(svc, appt?.date) ?? appt?.price ?? null;
  };

  const hasServices = (upd) =>
    !!upd && DATE_RE.test(String(upd.from || "")) &&
    !!upd.services && Object.keys(upd.services).length > 0;

  // La programación todavía no empezó: hay que avisar y distinguir fechas.
  const isPending = (upd, today = todayCO()) => hasServices(upd) && today < upd.from;

  const merge = (svc, ov) => {
    const out = { ...svc };
    for (const k of FIELDS) if (ov[k] !== undefined) out[k] = ov[k];
    return out;
  };

  // El servicio tal como rige para una fecha. Sin fecha, el de hoy.
  const serviceOn = (svc, date, upd) => {
    if (!svc || !hasServices(upd)) return svc;
    const ov = upd.services[svc.id];
    if (!ov) return svc;
    return String(date || todayCO()) >= upd.from ? merge(svc, ov) : svc;
  };

  const servicesOn = (services, date, upd) =>
    (services || []).map((s) => serviceOn(s, date, upd));

  // Precio de una cita: el del día de la semana si existe, si no el normal.
  // null para los de valoración. day es la clave ("mar") cuando aplica uno
  // especial.
  const priceOn = (svc, date, upd) => {
    const s = serviceOn(svc, date, upd);
    if (!s || s.quote) return null;
    const temporada = date ? precioTemporada(s, date) : null;
    if (temporada) return { price: temporada, day: null, note: "", service: s, temporada: true };
    const dia = date ? dayKey(date) : null;
    const special = dia && !pausado(String(date), dia) ? Number(s.dayPrices?.[dia]) : 0;
    if (special > 0) return { price: special, day: dayKey(date), note: "", service: s };
    return { price: Number(s.price) || 0, day: null, note: s.note || "", service: s };
  };

  // Vuelve la programación el precio normal (cuando la fecha ya llegó).
  const applyUpdate = (services, upd) => {
    if (!hasServices(upd)) return services;
    return (services || []).map((s) => (upd.services[s.id] ? merge(s, upd.services[s.id]) : s));
  };

  // Si la fecha ya llegó, devuelve el admin_store con los precios aplicados y
  // la programación en null (no ausente: el panel mezcla lo que recibe sobre
  // su estado y una clave ausente dejaría viva la vieja). Si no, igual.
  const settle = (admin, today = todayCO()) => {
    const upd = admin?.priceUpdate;
    if (!upd) return admin;
    if (DATE_RE.test(String(upd.from || "")) && today < upd.from) return admin;
    const rest = { ...admin, priceUpdate: null };
    return hasServices(upd) ? { ...rest, services: applyUpdate(admin.services, upd) } : rest;
  };

  // Limpia lo que manda el panel: solo servicios que existen y campos válidos.
  const sanitize = (upd, services) => {
    if (!upd || typeof upd !== "object" || !DATE_RE.test(String(upd.from || ""))) return null;
    const ids = new Set((services || []).map((s) => s.id));
    const out = {};
    for (const [id, raw] of Object.entries(upd.services || {})) {
      if (!ids.has(id) || !raw || typeof raw !== "object") continue;
      const o = {};
      if (typeof raw.name === "string" && raw.name.trim()) o.name = raw.name.trim().slice(0, 80);
      const p = Number(raw.price);
      if (raw.price !== undefined && raw.price !== "" && Number.isFinite(p) && p >= 0 && p <= 10000000) o.price = Math.round(p);
      if (typeof raw.note === "string") o.note = raw.note.trim().slice(0, 20);
      if (raw.dayPrices && typeof raw.dayPrices === "object") {
        o.dayPrices = Object.fromEntries(
          Object.entries(raw.dayPrices)
            .map(([k, v]) => [k, Math.round(Number(v))])
            .filter(([k, v]) => DIAS.includes(k) && v > 0 && v <= 10000000)
        );
      }
      if (Object.keys(o).length) out[id] = o;
    }
    return {
      from: upd.from,
      notice: upd.notice !== false,
      message: typeof upd.message === "string" ? upd.message.trim().slice(0, 240) : "",
      services: out,
    };
  };

  // Para el catálogo público: solo lo que hace falta mostrar.
  const publicUpdate = (upd, activeIds, today = todayCO()) => {
    if (!isPending(upd, today)) return null;
    const services = Object.fromEntries(
      Object.entries(upd.services).filter(([id]) => activeIds.has(id))
    );
    if (!Object.keys(services).length) return null;
    return { from: upd.from, notice: upd.notice !== false, message: upd.message || "", services };
  };

  // Texto del aviso.
  const noticeText = (upd) =>
    (upd?.message || "").trim() ||
    `Las citas del ${fechaLarga(upd?.from)} en adelante se cobran con la lista nueva. Las de antes conservan el precio actual.`;

  const api = {
    PAUSAS, pausado, sinPausas,
    TEMPORADAS, temporadaEn, precioTemporada, temporadasProximas, fechasLargas, precioCobro,
    todayCO, dayKey, fechaLarga, isPending, serviceOn, servicesOn, priceOn,
    applyUpdate, settle, sanitize, publicUpdate, noticeText,
  };
  if (typeof globalThis !== "undefined") globalThis.JoxePrecios = api;
})();
