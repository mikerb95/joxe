// JOXE: el salón en vivo para el hero del home.
// A partir del catálogo (/api/catalog: sillas, a quién está asignada cada
// una, horarios) y de la ocupación pública (/api/store: citas sin datos del
// cliente y quién está en silla ahora) calcula el estado de cada silla, el
// próximo espacio libre y los bloques de la agenda de hoy.
// Es lógica pura (sin DOM) para poder probarla con node: salon.test.js.
(function () {
  const DIAS = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"];
  const NOMBRES = { dom: "domingo", lun: "lunes", mar: "martes", mie: "miércoles", jue: "jueves", vie: "viernes", sab: "sábado" };
  // Un espacio libre sirve si alcanza para el servicio más corto del salón.
  const MIN_HUECO = 30;

  const aMin = (t) => {
    const [h, m] = String(t).split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  // Fecha, día y minuto del día en hora de Colombia.
  const bogota = (fecha = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit",
      weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    }).formatToParts(fecha).map((x) => [x.type, x.value]));
    const dia = DIAS[["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday)];
    return {
      fecha: `${p.year}-${p.month}-${p.day}`, dia,
      min: Number(p.hour) * 60 + Number(p.minute), seg: Number(p.second),
    };
  };

  // 940 -> "3:40 p. m.", 960 -> "4 p. m."
  const hora = (min, conCeros = false) => {
    const h24 = Math.floor(min / 60) % 24, m = Math.floor(min % 60);
    const h = h24 % 12 === 0 ? 12 : h24 % 12;
    const mm = m || conCeros ? ":" + String(m).padStart(2, "0") : "";
    return `${h}${mm} ${h24 >= 12 ? "p. m." : "a. m."}`;
  };

  // Con `fecha` ("YYYY-MM-DD") respeta los días de horario especial (especiales.js).
  const turnoDe = (emp, dia, fecha) => {
    const normal = emp?.workHours?.[dia];
    const t = fecha && window.JoxeEspeciales ? window.JoxeEspeciales.turno(fecha, normal) : normal;
    return t?.active ? { s: aMin(t.start), e: aMin(t.end) } : null;
  };

  // Horario del salón un día: de la primera entrada a la última salida.
  const horarioDia = (employees, dia, fecha) => {
    let s = null, e = null;
    for (const emp of employees || []) {
      const t = turnoDe(emp, dia, fecha);
      if (!t) continue;
      if (s === null || t.s < s) s = t.s;
      if (e === null || t.e > e) e = t.e;
    }
    return s === null ? null : { s, e };
  };

  // Bloqueos del panel (los nuevos por rango y los viejos de media hora).
  const rangos = (store) => [
    ...(Array.isArray(store?.blockRanges) ? store.blockRanges : []),
    ...(Array.isArray(store?.blockedSlots) ? store.blockedSlots : []).map((b) => ({
      dateStart: b.date, dateEnd: b.date, allDay: false,
      timeStart: b.time, timeEnd: null, durMin: 30, employeeId: b.employeeId ?? null,
    })),
  ];

  // "2026-12-22" + 1 -> "2026-12-23" (en UTC para no depender de la zona).
  const sumarDias = (fecha, k) => {
    const d = new Date(fecha + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + k);
    return d.toISOString().slice(0, 10);
  };

  // Todo lo que ocupa a un empleado hoy, ordenado por hora de inicio.
  const bloquesDe = (store, emp, hoy) => {
    const out = [];
    for (const a of store?.appointments || []) {
      if (a.date !== hoy.fecha || a.stylist !== emp.name || a.status === "cancelled" || !a.time) continue;
      const s = aMin(a.time);
      out.push({ s, e: s + (Number(a.serviceDur) || 60), tipo: "cita", servicio: a.service || "" });
    }
    for (const l of store?.live || []) {
      if (l.stylist !== emp.name || !Number.isFinite(Number(l.startedAt))) continue;
      const b = bogota(new Date(Number(l.startedAt)));
      if (b.fecha !== hoy.fecha) continue;
      out.push({ s: b.min, e: b.min + (Number(l.serviceDur) || 60), tipo: "en-silla", servicio: l.service || "" });
    }
    for (const r of rangos(store)) {
      if (r.employeeId != null && r.employeeId !== emp.id) continue;
      if (hoy.fecha < r.dateStart || hoy.fecha > (r.dateEnd || r.dateStart)) continue;
      if (r.allDay) { out.push({ s: 0, e: 1440, tipo: "bloqueo" }); continue; }
      const s = aMin(r.timeStart);
      out.push({ s, e: r.timeEnd ? aMin(r.timeEnd) : s + (r.durMin || 30), tipo: "bloqueo" });
    }
    return out.sort((x, y) => x.s - y.s);
  };

  // Primer minuto desde `desde` en que el turno deja un hueco de MIN_HUECO.
  const primerHueco = (bloques, turno, desde) => {
    const candidatos = [Math.max(desde, turno.s), ...bloques.map((b) => b.e).filter((e) => e > desde)];
    candidatos.sort((a, b) => a - b);
    for (const c of candidatos) {
      if (c < turno.s || c + MIN_HUECO > turno.e) continue;
      if (!bloques.some((b) => b.s < c + MIN_HUECO && c < b.e)) return c;
    }
    return null;
  };

  const estadoSalon = (catalog, store, fecha = new Date()) => {
    const hoy = bogota(fecha);
    const ahora = hoy.min + hoy.seg / 60;
    const employees = catalog?.employees || [];
    const horario = horarioDia(employees, hoy.dia, hoy.fecha);
    const abierto = !!horario && ahora >= horario.s && ahora < horario.e;
    const n = Math.max(0, Math.min(12, Number(catalog?.chairsCount) || 0));

    const sillas = Array.from({ length: n }, (_, i) => {
      const num = i + 1;
      const emp = employees.find((e) => e.id === catalog?.chairAssignments?.[num]) || null;
      const base = { num, empleado: emp ? emp.name : null, bloques: [] };
      if (!emp) return { ...base, estado: "sin-asignar" };
      const turno = turnoDe(emp, hoy.dia, hoy.fecha);
      const bloques = bloquesDe(store, emp, hoy);
      const diaLibre = !turno || bloques.some((b) => b.tipo === "bloqueo" && b.s <= turno.s && b.e >= turno.e);
      if (diaLibre) return { ...base, estado: "descansa" };
      const out = { ...base, turno, bloques: bloques.filter((b) => b.e > turno.s && b.s < turno.e) };
      if (ahora < turno.s || ahora >= turno.e) return { ...out, estado: "fuera" };
      const enCurso = bloques.filter((b) => b.s <= ahora && ahora < b.e);
      const atendiendo = enCurso.find((b) => b.tipo === "en-silla") || enCurso.find((b) => b.tipo === "cita");
      if (atendiendo) {
        return { ...out, estado: "ocupado", servicio: atendiendo.servicio, termina: atendiendo.e,
          progreso: (ahora - atendiendo.s) / (atendiendo.e - atendiendo.s) };
      }
      if (enCurso.length) return { ...out, estado: "no-disponible", termina: Math.max(...enCurso.map((b) => b.e)) };
      const sig = bloques.find((b) => b.s > ahora);
      return { ...out, estado: "libre", hasta: sig ? Math.min(sig.s, turno.e) : turno.e };
    });

    // Próximo espacio: una silla libre ahora o el primer hueco de hoy.
    let proximo = null;
    const libre = sillas.find((s) => s.estado === "libre" && s.hasta - ahora >= MIN_HUECO);
    if (libre) proximo = { tipo: "ahora", silla: libre.num, empleado: libre.empleado, hasta: libre.hasta };
    else {
      for (const s of sillas) {
        if (!s.turno) continue;
        const c = primerHueco(s.bloques, s.turno, ahora);
        if (c !== null && (!proximo || c < proximo.min)) proximo = { tipo: "hoy", silla: s.num, empleado: s.empleado, min: c };
      }
    }
    if (!proximo) {
      const i = DIAS.indexOf(hoy.dia);
      for (let k = 1; k <= 7; k++) {
        const d = DIAS[(i + k) % 7];
        const h = horarioDia(employees, d, sumarDias(hoy.fecha, k));
        if (!h) continue;
        proximo = { tipo: "otro-dia", dia: k === 1 ? "mañana" : `el ${NOMBRES[d]}`, min: h.s };
        break;
      }
    }

    let texto;
    if (abierto) texto = `Abierto ahora · hasta las ${hora(horario.e)}`;
    else if (horario && ahora < horario.s) texto = `Cerrado · abrimos hoy a las ${hora(horario.s)}`;
    else texto = proximo?.tipo === "otro-dia" ? `Cerrado · abrimos ${proximo.dia}` : "Cerrado";

    // En el hero solo salen las sillas en servicio hoy: sin barbero asignado
    // o con el barbero descansando no aportan nada.
    const enServicio = sillas.filter((s) => s.estado !== "sin-asignar" && s.estado !== "descansa");
    return { hoy, ahora, abierto, texto, horario, sillas: enServicio, proximo };
  };

  window.JoxeSalon = { estadoSalon, hora, bogota, MIN_HUECO };
})();
