// JOXE: días con horario especial (temporada de fin de año).
// Ese día el salón abre de `start` a `end`, y quien trabaja ese día (según su
// workHours) lo hace en ese horario en vez del suyo de siempre. Quien
// descansa ese día de la semana sigue descansando.
// Lo leen la reserva (portal.jsx), el panel (admin.jsx), el salón en vivo del
// home (salon.js) y el horario de /cita (horario.js). Para agregar o quitar un
// día basta con editar esta lista.
(function () {
  const HORARIOS = {
    "2026-12-23": { start: "06:00", end: "22:00" },
    "2026-12-24": { start: "06:00", end: "22:00" },
    "2026-12-30": { start: "06:00", end: "22:00" },
    "2026-12-31": { start: "06:00", end: "22:00" },
  };

  // "YYYY-MM-DD" -> { start, end } o null si ese día va con el horario normal.
  const de = (fecha) => HORARIOS[fecha] || null;

  // Turno de un empleado una fecha: el especial si trabaja ese día.
  // `turno` es el de su workHours ({ active, start, end }) o undefined.
  const turno = (fecha, normal) => {
    const esp = de(fecha);
    if (!esp || !normal?.active) return normal;
    return { ...normal, start: esp.start, end: esp.end };
  };

  window.JoxeEspeciales = { HORARIOS, de, turno };
})();
