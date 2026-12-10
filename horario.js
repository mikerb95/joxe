// JOXE: horario del salón a partir del catálogo (/api/catalog).
// Lo usan la página del QR (/cita) y el aviso para imprimir (Aviso.html).
// No hay un horario fijo del salón: sale de los workHours de cada empleado.
// El salón está abierto un día si al menos uno trabaja, desde la primera
// entrada hasta la última salida.
(function () {
  const DIAS = ["lun", "mar", "mie", "jue", "vie", "sab", "dom"];
  const NOMBRES = {
    lun: "Lunes", mar: "Martes", mie: "Miércoles", jue: "Jueves",
    vie: "Viernes", sab: "Sábado", dom: "Domingo",
  };
  const JS_DIA = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"];

  const aMin = (t) => {
    const [h, m] = String(t).split(":").map(Number);
    return h * 60 + (m || 0);
  };

  const horarioSalon = (employees) => {
    const out = {};
    for (const d of DIAS) {
      let ini = null, fin = null;
      for (const e of employees || []) {
        const dia = e.workHours?.[d];
        if (!dia?.active) continue;
        if (ini === null || aMin(dia.start) < aMin(ini)) ini = dia.start;
        if (fin === null || aMin(dia.end) > aMin(fin)) fin = dia.end;
      }
      out[d] = ini ? { start: ini, end: fin } : null;
    }
    return out;
  };

  // "21:00" -> "9 p. m.", "09:30" -> "9:30 a. m."
  const hora = (t) => {
    const [h, m] = String(t).split(":").map(Number);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h >= 12 ? "p. m." : "a. m."}`;
  };

  const ahoraBogota = (fecha_ = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Bogota", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(fecha_).map(x => [x.type, x.value]));
    const idx = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    const fecha = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(fecha_);
    return { dia: JS_DIA[idx], fecha, min: Number(p.hour) * 60 + Number(p.minute) };
  };

  // "2026-12-22" + 1 -> "2026-12-23"
  const sumarDias = (fecha, k) => {
    const d = new Date(fecha + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + k);
    return d.toISOString().slice(0, 10);
  };

  // Horario de un día concreto: el especial (especiales.js) si esa fecha lo
  // tiene y alguien trabaja ese día de la semana; si no, el de la semana.
  const delDia = (horario, dia, fecha) => {
    const esp = window.JoxeEspeciales?.de(fecha);
    return esp && horario[dia] ? { start: esp.start, end: esp.end } : horario[dia];
  };

  // Días especiales que todavía no pasan: [{ fecha, texto: "Miércoles 23 de diciembre", horas }]
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
    "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const especialesProximos = (horario, fecha_ = new Date()) => {
    const hoy = ahoraBogota(fecha_).fecha;
    return Object.entries(window.JoxeEspeciales?.HORARIOS || {})
      .filter(([f]) => f >= hoy)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([f, h]) => {
        const d = new Date(f + "T12:00:00Z");
        const dia = JS_DIA[d.getUTCDay()];
        if (!horario[dia]) return null;
        return {
          fecha: f, dia,
          texto: `${NOMBRES[dia]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`,
          horas: `${hora(h.start)} - ${hora(h.end)}`,
        };
      })
      .filter(Boolean);
  };

  // { abierto, texto }: "Abierto ahora · hasta las 9 p. m." o cuándo abre.
  const estado = (horario, fecha) => {
    const { dia, fecha: f, min } = ahoraBogota(fecha);
    const hoy = delDia(horario, dia, f);
    if (hoy && min >= aMin(hoy.start) && min < aMin(hoy.end)) {
      return { abierto: true, texto: `Abierto ahora · hasta las ${hora(hoy.end)}` };
    }
    if (hoy && min < aMin(hoy.start)) {
      return { abierto: false, texto: `Cerrado ahora · abrimos hoy a las ${hora(hoy.start)}` };
    }
    const i = DIAS.indexOf(dia);
    for (let k = 1; k <= 7; k++) {
      const d = DIAS[(i + k) % 7];
      const h = delDia(horario, d, sumarDias(f, k));
      if (!h) continue;
      const cuando = k === 1 ? "mañana" : `el ${NOMBRES[d].toLowerCase()}`;
      return { abierto: false, texto: `Cerrado ahora · abrimos ${cuando} a las ${hora(h.start)}` };
    }
    return null;
  };

  // Agrupa días seguidos con el mismo horario:
  // [{ dias: "Jueves a sábado", horas: "10 a. m. - 9 p. m.", claves: [...] }, ...]
  const grupos = (horario) => {
    const out = [];
    for (const d of DIAS) {
      const h = horario[d];
      const horas = h ? `${hora(h.start)} - ${hora(h.end)}` : "Cerrado";
      const ult = out[out.length - 1];
      if (ult && ult.horas === horas) ult.claves.push(d);
      else out.push({ horas, claves: [d], cerrado: !h });
    }
    for (const g of out) {
      const n = g.claves.map(k => NOMBRES[k]);
      g.dias = n.length === 1 ? n[0]
        : n.length === 2 ? `${n[0]} y ${n[1].toLowerCase()}`
        : `${n[0]} a ${n[n.length - 1].toLowerCase()}`;
    }
    return out;
  };

  window.JoxeHorario = { DIAS, NOMBRES, horarioSalon, hora, ahoraBogota, estado, grupos, especialesProximos };
})();
