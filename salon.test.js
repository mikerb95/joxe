// Pruebas del salón en vivo del hero. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.window = globalThis;
await import("./especiales.js");
await import("./salon.js");
const S = window.JoxeSalon;

// Viernes 4 de diciembre de 2026. Bogotá es UTC-5 todo el año.
const a = (hhmm) => new Date(`2026-12-04T${hhmm}:00-05:00`);
const turno = { active: true, start: "10:00", end: "20:00" };
const semana = { lun: turno, mar: turno, mie: turno, jue: turno, vie: turno, sab: turno, dom: turno };
const catalog = {
  chairsCount: 3,
  chairAssignments: { 1: "e1", 2: "e2", 3: "viejo" },
  employees: [
    { id: "e1", name: "Joxe", workHours: semana },
    { id: "e2", name: "Stiven", workHours: { ...semana, vie: { ...turno, active: false } } },
  ],
};
const cita = (time, dur, stylist = "Joxe", extra = {}) =>
  ({ id: time + stylist, date: "2026-12-04", time, serviceDur: dur, stylist, service: "Corte dama", status: "scheduled", ...extra });

test("solo salen las sillas en servicio: ni sin barbero ni con el barbero descansando", () => {
  const r = S.estadoSalon(catalog, { appointments: [] }, a("15:13"));
  assert.deepEqual(r.sillas.map(x => x.num), [1]);
  const todos = S.estadoSalon({ ...catalog, chairAssignments: { 1: "e1", 2: "e1" } }, { appointments: [] }, a("15:13"));
  assert.equal(todos.sillas.length, 2);
});

test("una cita en curso ocupa la silla y da el progreso", () => {
  const r = S.estadoSalon(catalog, { appointments: [cita("15:00", 60)] }, a("15:15"));
  const s = r.sillas[0];
  assert.equal(s.estado, "ocupado");
  assert.equal(s.termina, 16 * 60);
  assert.ok(Math.abs(s.progreso - 0.25) < 0.01);
  assert.equal(r.proximo.tipo, "hoy");
  assert.equal(r.proximo.min, 16 * 60);
});

test("quien está en silla sin cita (startedAt) también ocupa", () => {
  const live = [{ stylist: "Joxe", service: "Corte hombre", serviceDur: 60, startedAt: a("15:00").getTime() }];
  const r = S.estadoSalon(catalog, { appointments: [], live }, a("15:30"));
  assert.equal(r.sillas[0].estado, "ocupado");
  assert.equal(r.sillas[0].servicio, "Corte hombre");
});

test("las citas canceladas no ocupan y la silla libre dice hasta cuándo", () => {
  const r = S.estadoSalon(catalog, { appointments: [cita("15:00", 60, "Joxe", { status: "cancelled" }), cita("17:00", 60)] }, a("15:13"));
  assert.equal(r.sillas[0].estado, "libre");
  assert.equal(r.sillas[0].hasta, 17 * 60);
  assert.deepEqual([r.proximo.tipo, r.proximo.silla], ["ahora", 1]);
});

test("un hueco más corto que el mínimo no cuenta como próximo espacio", () => {
  const r = S.estadoSalon(catalog, { appointments: [cita("14:00", 60), cita("15:20", 60), cita("16:30", 60)] }, a("15:00"));
  assert.equal(r.sillas[0].estado, "libre");
  assert.equal(r.proximo.tipo, "hoy");
  assert.equal(r.proximo.min, 17 * 60 + 30);
});

test("un bloqueo de todo el día manda al empleado a descansar", () => {
  const store = { appointments: [], blockRanges: [{ dateStart: "2026-12-04", dateEnd: "2026-12-04", allDay: true, employeeId: "e1" }] };
  const r = S.estadoSalon(catalog, store, a("12:00"));
  assert.equal(r.sillas.length, 0);
  assert.equal(r.proximo.tipo, "otro-dia");
});

test("antes de abrir y después de cerrar", () => {
  const antes = S.estadoSalon(catalog, { appointments: [] }, a("08:00"));
  assert.equal(antes.abierto, false);
  assert.match(antes.texto, /abrimos hoy a las 10 a\. m\./);
  assert.deepEqual([antes.proximo.tipo, antes.proximo.min], ["hoy", 600]);
  const despues = S.estadoSalon(catalog, { appointments: [] }, a("21:30"));
  assert.equal(despues.abierto, false);
  assert.deepEqual([despues.proximo.tipo, despues.proximo.dia], ["otro-dia", "mañana"]);
});

test("formato de hora", () => {
  assert.equal(S.hora(940), "3:40 p. m.");
  assert.equal(S.hora(960), "4 p. m.");
  assert.equal(S.hora(600, true), "10:00 a. m.");
  assert.equal(S.hora(0), "12 a. m.");
});

test("23, 24, 30 y 31 de diciembre: de 6 a. m. a 10 p. m. para quien trabaja ese día", () => {
  const dia = (fecha, hhmm) => new Date(`${fecha}T${hhmm}:00-05:00`);
  const temprano = S.estadoSalon(catalog, { appointments: [] }, dia("2026-12-23", "06:30"));
  assert.equal(temprano.abierto, true);
  assert.match(temprano.texto, /hasta las 10 p\. m\./);
  assert.deepEqual(temprano.horario, { s: 360, e: 1320 });
  assert.equal(temprano.sillas[0].estado, "libre");
  const noche = S.estadoSalon(catalog, { appointments: [] }, dia("2026-12-31", "21:30"));
  assert.equal(noche.abierto, true);
  // El 22 sigue normal y avisa que el 23 se abre a las 6.
  const antes = S.estadoSalon(catalog, { appointments: [] }, dia("2026-12-22", "21:30"));
  assert.equal(antes.abierto, false);
  assert.deepEqual([antes.proximo.dia, antes.proximo.min], ["mañana", 360]);
  // El 25 vuelve al horario de siempre.
  const despues = S.estadoSalon(catalog, { appointments: [] }, dia("2026-12-25", "08:00"));
  assert.match(despues.texto, /abrimos hoy a las 10 a\. m\./);
});
