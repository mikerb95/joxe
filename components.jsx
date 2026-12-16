// JOXE ASESORES DE IMAGEN — Componentes
// Paleta: noir, ivory, bronze

const Placeholder = ({ label, ratio = "4/5", tone = "ivory", note }) => {
  const bg = tone === "noir" ? "#141212" : "#EDE6DA";
  const fg = tone === "noir" ? "rgba(230,220,200,0.55)" : "rgba(20,18,18,0.55)";
  const stripe = tone === "noir" ? "rgba(230,220,200,0.06)" : "rgba(20,18,18,0.05)";
  return (
    <div
      style={{
        aspectRatio: ratio,
        background: `repeating-linear-gradient(135deg, ${bg} 0 22px, ${stripe} 22px 23px)`,
        color: fg,
        position: "relative",
        overflow: "hidden",
        width: "100%",
      }}
    >
      <div style={{
        position: "absolute", inset: 0, display: "flex",
        flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: 8, padding: 24, textAlign: "center",
      }}>
        <span style={{
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase",
          padding: "4px 10px", border: `1px solid ${fg}`, borderRadius: 999,
        }}>placeholder</span>
        <div style={{
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 11, lineHeight: 1.5, maxWidth: 260, letterSpacing: "0.02em",
        }}>
          {label}
        </div>
        {note && <div style={{
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 9, opacity: 0.7, marginTop: 4, letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}>{note}</div>}
      </div>
    </div>
  );
};

const Mono = ({ children, style }) => (
  <span style={{
    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
    fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
    ...style,
  }}>{children}</span>
);

// ——————————————————————————————————————————————
// NAV
// ——————————————————————————————————————————————
// Un solo fetch de /api/reviews para toda la página: el nav también necesita
// saber si hay reseñas publicadas, para no enlazar a una sección que no se
// pinta cuando todavía no hay ninguna aprobada.
const useReviewsFeed = () => {
  const [data, setData] = React.useState(null);
  React.useEffect(() => {
    fetch("/api/reviews")
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(setData)
      .catch(() => {});
  }, []);
  return data;
};

// Lo mismo para la academia: el nav necesita saber si hay clases publicadas
// para no enlazar a una página que todavía está vacía.
const useAcademy = () => {
  const [data, setData] = React.useState(null);
  React.useEffect(() => {
    fetch("/api/academy")
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(setData)
      .catch(() => {});
  }, []);
  return data;
};

// hrefPrefix deja reusar el nav fuera del home: en /academia los anchors tienen
// que apuntar a "/#servicios", no a una sección que no existe en esa página.
const Nav = ({ onReserveClick, scrolled, hasReviews, hasAcademy, hrefPrefix = "" }) => {
  const [open, setOpen] = React.useState(false);
  const links = [
    ["Joxe", "/joxe"],
    ["Servicios", `${hrefPrefix}#servicios`],
    ...(HAS_GALLERY ? [["Galería", `${hrefPrefix}#galeria`]] : []),
    ...(hasReviews ? [["Reseñas", `${hrefPrefix}#resenas`]] : []),
    // El enlace lleva al adelanto del home, no directo a /academia: desde ahí
    // el botón "Ver las clases" abre la página completa. Fuera del home el
    // prefijo lo convierte en "/#academia".
    ...(hasAcademy ? [["Academia", `${hrefPrefix}#academia`]] : []),
    ["Ubicación", `${hrefPrefix}#ubicacion`],
  ];
  return (
    <>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        padding: "18px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrolled ? "rgba(12,12,12,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        transition: "background 0.4s, backdrop-filter 0.4s, padding 0.4s",
        color: "var(--ivory)",
      }}>
        <a href={`${hrefPrefix}#top`} style={{
          fontFamily: "var(--display)", fontSize: 22, letterSpacing: "0.3em",
          color: "var(--ivory)", textDecoration: "none", fontWeight: 400,
        }}>
          JOXE
        </a>
        <div className="nav-links" style={{ display: "flex", gap: 36, alignItems: "center" }}>
          {links.map(([label, href]) => (
            <a key={href} href={href} style={{
              color: "var(--ivory)", textDecoration: "none",
              fontFamily: "var(--sans)", fontSize: 13, letterSpacing: "0.1em",
              opacity: 0.85,
            }}>{label}</a>
          ))}
          <a href="Cuenta.html" style={{
            color: "var(--ivory)", textDecoration: "none",
            fontFamily: "var(--sans)", fontSize: 13, letterSpacing: "0.1em",
            opacity: 0.85,
          }}>Mi cuenta</a>
          <a href="CheckIn.html" style={{
            color: "var(--bronze)", textDecoration: "none",
            fontFamily: "var(--sans)", fontSize: 12, letterSpacing: "0.15em",
            textTransform: "uppercase", opacity: 0.9,
          }}>Check-In</a>
          <button onClick={onReserveClick} style={{
            border: "1px solid var(--bronze)", background: "transparent",
            color: "var(--bronze)", padding: "10px 22px",
            fontFamily: "var(--sans)", fontSize: 12, letterSpacing: "0.2em",
            textTransform: "uppercase", cursor: "pointer",
            transition: "all 0.3s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "var(--bronze)"; e.currentTarget.style.color = "var(--noir)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--bronze)"; }}
          >
            Reservar
          </button>
        </div>
        <button className="nav-burger" onClick={() => setOpen(!open)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open}
          style={{
            display: "none", background: "transparent", border: "none",
            color: "var(--ivory)", cursor: "pointer", padding: 8,
          }}>
          <div style={{ width: 22, height: 1, background: "var(--ivory)", marginBottom: 6 }} />
          <div style={{ width: 22, height: 1, background: "var(--ivory)" }} />
        </button>
      </nav>
      {open && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 49, background: "var(--noir)",
          padding: "90px 32px 32px", display: "flex", flexDirection: "column", gap: 28,
        }}>
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} style={{
              color: "var(--ivory)", textDecoration: "none",
              fontFamily: "var(--display)", fontSize: 34, letterSpacing: "0.02em",
            }}>{label}</a>
          ))}
          <a href="Cuenta.html" onClick={() => setOpen(false)} style={{
            color: "var(--ivory)", textDecoration: "none",
            fontFamily: "var(--display)", fontSize: 34, letterSpacing: "0.02em",
          }}>Mi cuenta</a>
          <a href="CheckIn.html" onClick={() => setOpen(false)} style={{
            color: "var(--bronze)", textDecoration: "none",
            fontFamily: "var(--sans)", fontSize: 15, letterSpacing: "0.2em",
            textTransform: "uppercase",
          }}>Check-In →</a>
          <button onClick={() => { setOpen(false); onReserveClick(); }} style={{
            marginTop: 20, border: "1px solid var(--bronze)", background: "transparent",
            color: "var(--bronze)", padding: "16px 22px",
            fontFamily: "var(--sans)", fontSize: 13, letterSpacing: "0.2em",
            textTransform: "uppercase", cursor: "pointer", width: "fit-content",
          }}>
            Reservar cita
          </button>
        </div>
      )}
    </>
  );
};

// ——————————————————————————————————————————————
// HERO
// ——————————————————————————————————————————————
// El salón en vivo: a la derecha el plano con las sillas en L invertida
// (la primera mitad contra la pared del fondo, el resto contra la de la
// derecha), arriba el estado y el reloj; abajo, a todo el ancho, la agenda
// de hoy. Los cálculos viven en salon.js. Las líneas del titular entran
// solas al cargar (data-mv-carga); el resto de la página entra con el scroll.

// Catálogo y ocupación pública. La ocupación se refresca cada minuto (solo
// con la pestaña a la vista) y el reloj cada segundo.
const useSalonVivo = () => {
  const [datos, setDatos] = React.useState(null);
  const [ahora, setAhora] = React.useState(() => new Date());
  React.useEffect(() => {
    let vivo = true;
    const json = url => fetch(url).then(r => r.ok ? r.json() : Promise.reject());
    const cargar = () => Promise.all([json("/api/catalog"), json("/api/store")])
      .then(([catalog, store]) => { if (vivo) setDatos({ catalog, store }); })
      .catch(() => {});
    cargar();
    const datosT = setInterval(() => { if (!document.hidden) cargar(); }, 60000);
    const reloj = setInterval(() => setAhora(new Date()), 1000);
    return () => { vivo = false; clearInterval(datosT); clearInterval(reloj); };
  }, []);
  const S = window.JoxeSalon;
  const estado = React.useMemo(
    () => (S && datos ? S.estadoSalon(datos.catalog, datos.store, ahora) : null),
    [datos, ahora]
  );
  return { estado, ahora };
};

// "en 25 min", "en 1 h 20 min"
const enCuanto = (min) => {
  const m = Math.max(1, Math.ceil(min));
  if (m < 60) return `en ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return `en ${h} h${r ? ` ${r} min` : ""}`;
};

// "Corte hombre (con mascarilla…)" -> "Corte hombre"
const servicioCorto = (s) => {
  const t = String(s || "").replace(/\s*\(.*$/, "").trim();
  return t.length > 24 ? t.slice(0, 23) + "…" : t;
};

// Posición de cada silla en el plano. Mitad arriba (mirando a la pared del
// fondo) y el resto en la pared derecha (mirando a la derecha).
// Las paredes forman la L invertida pegada arriba y a la derecha del marco;
// la esquina abierta de abajo a la izquierda la ocupan el estado y el reloj.
const geometriaPlano = (n) => {
  const arriba = Math.max(1, Math.ceil(n / 2));
  const derecha = Math.max(0, n - arriba);
  const ancho = Math.max(110 + (arriba - 1) * 180 + 250, 560);
  const paredX = ancho - 40;
  const pos = [];
  for (let i = 0; i < arriba; i++) pos.push({ x: 110 + i * 180, y: 110, rot: 0, lado: "abajo" });
  for (let i = 0; i < derecha; i++) pos.push({ x: paredX - 64, y: 300 + i * 170, rot: 90, lado: "izq" });
  const alto = Math.max(520, (derecha ? 300 + (derecha - 1) * 170 : 110) + 130);
  return { pos, paredX, ancho, alto };
};

const textoSilla = (s) => {
  const S = window.JoxeSalon;
  switch (s.estado) {
    case "ocupado": return [servicioCorto(s.servicio) || "En servicio", `Termina ${enCuanto(s.termina - S.bogota().min)}`];
    case "libre": return ["Libre ahora", `hasta las ${S.hora(s.hasta)}`];
    case "no-disponible": return ["No disponible", `hasta las ${S.hora(s.termina)}`];
    default: return ["Fuera de turno", S.bogota().min < s.turno.s ? `entra a las ${S.hora(s.turno.s)}` : ""];
  }
};

const Silla = ({ s, p }) => {
  const [l1, l2] = textoSilla(s);
  const C = 2 * Math.PI * 48;
  const apagada = !["ocupado", "libre"].includes(s.estado);
  const titulo = `Silla ${s.num}${s.empleado ? " · " + s.empleado : ""}`;
  const lx = p.lado === "izq" ? p.x - 76 : p.x;
  const ly = p.lado === "izq" ? p.y - 14 : p.y + 82;
  const ancla = p.lado === "izq" ? "end" : "middle";
  return (
    <g>
      <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`} className={apagada ? "pl-apagada" : ""}>
        <line className="pl-espejo" x1="-38" x2="38" y1="-66" y2="-66" />
        {s.estado === "libre" && <>
          <circle className="pl-pulso" r="46" />
          <circle className="pl-libre" r="46" />
        </>}
        {s.estado === "ocupado" && <>
          <circle className="pl-pista" r="48" />
          <circle className="pl-avance" r="48" transform="rotate(-90)"
            strokeDasharray={`${(Math.min(1, s.progreso) * C).toFixed(1)} ${C.toFixed(1)}`} />
        </>}
        <rect className="pl-asiento" x="-24" y="-40" width="48" height="10" rx="3" />
        <rect className={"pl-asiento" + (apagada ? " pl-punteado" : "")} x="-26" y="-25" width="52" height="46" rx="12" />
        <path className="pl-respaldo" d="M-28 26Q0 40 28 26" />
        {s.estado === "ocupado" && <circle className="pl-cliente" cy="1" r="13" />}
      </g>
      <text className="pl-tit" x={lx} y={ly} textAnchor={ancla}>{titulo}</text>
      <text className="pl-l1" x={lx} y={ly + 21} textAnchor={ancla}>{l1}</text>
      {l2 && <text className="pl-l2" x={lx} y={ly + 39} textAnchor={ancla}>{l2}</text>}
    </g>
  );
};

const PlanoSalon = ({ estado, ahora }) => {
  const S = window.JoxeSalon;
  const reloj = S ? S.hora(S.bogota(ahora).min, true).split(" ") : null;
  const sillas = estado?.sillas || [];
  const g = geometriaPlano(sillas.length || 3);
  return (
    <div className="plano">
      {["a", "b", "c", "d"].map(k => <span key={k} className={"pl-esq " + k} aria-hidden="true" />)}
      <div className="pl-cajetin" data-mv-carga="0.4">
        <div className="pl-estado" style={{ visibility: estado ? "visible" : "hidden" }}>
          <span className={"pl-punto" + (estado?.abierto ? " on" : "")} aria-hidden="true" />
          {estado?.texto || "Cargando"}
        </div>
        {reloj && (
          <div className="pl-reloj" aria-label={`Son las ${reloj.join(" ")}`}>
            {reloj[0]}<span>{reloj.slice(1).join(" ")}</span>
          </div>
        )}
        <p className="pl-lema">Así está el salón,<br />ahora mismo.</p>
      </div>
      <svg className="pl-svg" viewBox={`0 0 ${g.ancho} ${g.alto}`} preserveAspectRatio="xMaxYMin meet" role="img"
        aria-label={sillas.length
          ? "Plano del salón en vivo: " + sillas.map(s => `silla ${s.num}, ${textoSilla(s).join(" ")}`).join("; ")
          : "Plano del salón con sus sillas"}>
        <path className="pl-pared" d={`M20 40H${g.paredX}V${g.alto - 20}`} />
        {sillas.map((s, i) => <Silla key={s.num} s={s} p={g.pos[i]} />)}
      </svg>
      <span className="pl-pie izq" aria-hidden="true">Planta del salón</span>
      <span className="pl-pie der" aria-hidden="true">En vivo</span>
    </div>
  );
};

// Agenda de hoy: una fila por silla, del primer turno al último. Lo que ya
// pasó queda apagado, lo que está en curso en bronce y lo que viene a medias.
const AgendaHoy = ({ estado }) => {
  if (!estado?.horario) return null;
  const { s: ini, e: fin } = estado.horario;
  const pos = m => ((Math.max(ini, Math.min(fin, m)) - ini) / (fin - ini) * 100).toFixed(3) + "%";
  const horas = [];
  for (let h = Math.ceil(ini / 60); h <= Math.floor(fin / 60); h++) horas.push(h);
  const t = estado.ahora;
  return (
    <div className="agenda">
      <div className="ag-cab">
        <span className="ag-tit">Agenda de hoy</span>
        <div className="ag-ley" aria-hidden="true">
          <span><i style={{ background: "var(--bronze)" }} />En curso</span>
          <span><i style={{ background: "rgba(194,158,102,0.45)" }} />Reservado</span>
          <span><i style={{ background: "rgba(245,241,234,0.08)" }} />Libre</span>
        </div>
      </div>
      <div className="ag-cuerpo">
        {estado.sillas.map(s => (
          <div key={s.num} className="ag-fila">
            <span className="ag-nombre"><b>{s.empleado}</b><small>Silla {s.num}</small></span>
            <div className="ag-pista">
              {s.turno.s > ini && <div className="ag-fuera" style={{ left: 0, width: pos(s.turno.s) }} />}
              {s.turno.e < fin && <div className="ag-fuera" style={{ left: pos(s.turno.e), right: 0 }} />}
              {s.bloques.map((b, i) => (
                <div key={i} className={"ag-b " + (b.tipo === "bloqueo" ? "bloqueo" : b.e <= t ? "pasado" : b.s <= t ? "ahora" : "viene")}
                  style={{ left: pos(b.s), width: `calc(${pos(b.e)} - ${pos(b.s)})` }} />
              ))}
            </div>
          </div>
        ))}
        <div className="ag-fila ag-horas" aria-hidden="true">
          <span className="ag-nombre" />
          <div className="ag-pista">
            {horas.map(h => (
              <span key={h} className={h % 2 ? "impar" : ""} style={{ left: pos(h * 60) }}>{h % 12 === 0 ? 12 : h % 12}</span>
            ))}
          </div>
        </div>
        {t >= ini && t <= fin && (
          <div className="ag-aguja" aria-hidden="true">
            <div style={{ left: pos(t) }} />
          </div>
        )}
      </div>
    </div>
  );
};

const Hero = ({ onReserveClick }) => {
  const { estado, ahora } = useSalonVivo();
  const S = window.JoxeSalon;
  const p = estado?.proximo;
  let titulo = null, sub = null, cta = "Reservar cita →";
  if (p?.tipo === "ahora") {
    titulo = "Ahora mismo";
    sub = `Silla ${p.silla} con ${p.empleado}, libre hasta las ${S.hora(p.hasta)}`;
    cta = "Tomar este espacio →";
  } else if (p?.tipo === "hoy") {
    titulo = `Hoy, ${S.hora(p.min, true)}`;
    sub = `Silla ${p.silla} con ${p.empleado}${estado.abierto ? `, ${enCuanto(p.min - estado.ahora)}` : ""}`;
    cta = "Apartar ese turno →";
  } else if (p?.tipo === "otro-dia") {
    titulo = `${p.dia.charAt(0).toUpperCase()}${p.dia.slice(1)}, ${S.hora(p.min)}`;
  }

  return (
    <section id="top" style={{
      minHeight: "100vh", background: "var(--noir)", color: "var(--ivory)",
      position: "relative", display: "grid",
      gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr auto",
      alignItems: "stretch",
    }} className="hero-grid">
      <div style={{
        padding: "128px 64px 32px",
        display: "flex", flexDirection: "column", justifyContent: "center",
        gap: 32,
      }} className="hero-text" data-mv-carga="0.15">
        <Rotulo style={{ color: "var(--bronze)" }}>Soacha · San Mateo</Rotulo>
        <h1 data-mv="lineas" data-mv-carga="0.25" style={{
          fontFamily: "var(--display)", fontWeight: 400,
          fontSize: "clamp(46px, 5.6vw, 86px)", lineHeight: 1.02,
          letterSpacing: "-0.01em", margin: 0,
        }}>
          <L>La imagen</L>
          <L><em style={{ fontStyle: "italic", color: "var(--bronze)" }}>no se improvisa.</em></L>
          <L>Se diseña.</L>
        </h1>
        <div data-mv="sube" style={{ display: "flex", flexDirection: "column", gap: 10, minHeight: 168, justifyContent: "flex-end" }}>
          {titulo && <>
            <Mono style={{ fontSize: 10, color: "rgba(245,241,234,0.62)" }}>Próximo espacio</Mono>
            <div style={{
              fontFamily: "var(--display)", fontSize: "clamp(32px, 3vw, 46px)",
              lineHeight: 1, color: "var(--bronze)",
            }}>{titulo}</div>
            {sub && <p style={{ margin: 0, fontFamily: "var(--sans)", fontSize: 15, opacity: 0.75 }}>{sub}</p>}
          </>}
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", marginTop: 14 }}>
            <button onClick={onReserveClick} data-mv="iman" style={{
              background: "var(--bronze)", border: "none", color: "var(--noir)",
              padding: "18px 32px", fontFamily: "var(--sans)",
              fontSize: 13, letterSpacing: "0.2em", textTransform: "uppercase",
              cursor: "pointer", fontWeight: 500,
            }}>
              <span className="mv-iman-t">{cta}</span>
            </button>
            {/* Sin fotos reales no hay galería, y el enlace no lleva a nada. */}
            {HAS_GALLERY && (
              <a href="#galeria" style={{
                color: "var(--ivory)", fontFamily: "var(--sans)", fontSize: 13,
                letterSpacing: "0.2em", textTransform: "uppercase",
                padding: "18px 8px", borderBottom: "1px solid rgba(245,241,234,0.3)",
                textDecoration: "none",
              }}>
                Ver trabajos
              </a>
            )}
          </div>
        </div>
      </div>
      <div style={{ position: "relative" }} className="hero-image">
        <PlanoSalon estado={estado} ahora={ahora} />
      </div>
      <AgendaHoy estado={estado} />
    </section>
  );
};

// ——————————————————————————————————————————————
// MARQUEE
// ——————————————————————————————————————————————
// Una cinta métrica con los servicios: el motor la mueve y el scroll la
// acelera (o la hace retroceder si se sube). Sin motor corre con CSS, y con
// movimiento reducido se queda quieta. Las tres copias van sin gap entre
// ellas (cada ítem lleva su propio margen) para que un tercio del ancho
// sea exactamente una vuelta y no se note el empalme.
const Marquee = () => {
  const items = ["Corte", "Barba", "Tinturas", "Keratina", "Cepillado", "Ondulado permanente", "Limpieza facial", "Asesoría de imagen"];
  return (
    <div className="cinta" aria-hidden="true" style={{
      background: "var(--ivory)", color: "var(--noir)",
      padding: "28px 0 30px", borderTop: "1px solid rgba(20,18,18,0.1)",
      borderBottom: "1px solid rgba(20,18,18,0.1)",
    }}>
      <div className="cinta-pista" data-mv="cinta">
        {[...items, ...items, ...items].map((item, i) => (
          <div key={i} className="cinta-item">
            <span style={{
              fontFamily: "var(--display)", fontSize: 28,
              fontStyle: "italic", fontWeight: 400,
            }}>{item}</span>
            <span style={{ color: "var(--bronze)" }}>✦</span>
          </div>
        ))}
      </div>
      <div className="cinta-regla" />
    </div>
  );
};

// ——————————————————————————————————————————————
// SERVICIOS
// ——————————————————————————————————————————————
const formatPrice = (price, note) => {
  const formatted = "$" + Number(price).toLocaleString("es-CO");
  return note ? `${note} ${formatted}` : formatted;
};

// Un servicio en 0 es gratis; uno marcado "quote" no tiene precio fijo.
const formatServicePrice = (s) => {
  if (s.quote) return "Según valoración";
  if (Number(s.price) === 0) return "Gratis";
  return formatPrice(s.price, s.note);
};

// Precio especial según el día de la cita, ej. { mar: 16000 } → "Martes $16.000".
const DAY_NAMES = { lun:"Lunes", mar:"Martes", mie:"Miércoles", jue:"Jueves", vie:"Viernes", sab:"Sábado", dom:"Domingo" };
const dayPriceLabels = (s) => Object.entries(s.dayPrices || {})
  .filter(([k, v]) => DAY_NAMES[k] && Number(v) > 0)
  .map(([k, v]) => `${DAY_NAMES[k]} ${formatPrice(v)}`);

const formatDur = (mins) => {
  if (!mins) return "";
  if (mins >= 60 && mins % 60 === 0) return `${mins / 60} hrs`;
  if (mins > 60) return `${(mins / 60).toFixed(1).replace(".0", "")} hrs`;
  return `${mins} min`;
};

const FALLBACK_SERVICES = [
  { id:"s2",   name:"Corte hombre (con mascarilla puntos negros + cejas)", price:22000, dur:60,  active:true, dayPrices:{ mar:16000 } },
  { id:"s9",   name:"Corte hombre con barba",                              price:27000, dur:60,  active:true, dayPrices:{ mar:20000 } },
  { id:"s1",   name:"Corte dama",                                          price:20000, dur:60,  active:true },
  { id:"s12",  name:"Cepillado dama",                                      price:20000, dur:60,  active:true, note:"desde" },
  { id:"s13",  name:"Tinturas",                                            price:0,     dur:60,  active:true, quote:true },
  { id:"s6",   name:"Keratina alisado permanente dama",                    price:100000, dur:240, active:true, note:"desde" },
  { id:"s14",  name:"Keratina alisado permanente hombre (+ corte gratis)", price:90000, dur:240, active:true },
  { id:"s15",  name:"Ondulado permanente hombre (+ corte gratis)",         price:130000, dur:120, active:true },
  { id:"s16",  name:"Depilación de cejas con cera",                        price:10000, dur:60,  active:true },
  { id:"s17",  name:"Depilación de cejas con cuchilla",                    price:5000,  dur:60,  active:true },
  { id:"s18",  name:"Limpieza facial",                                     price:45000, dur:60,  active:true },
  { id:"s19",  name:"Corte + limpieza facial",                             price:55000, dur:60,  active:true },
  { id:"s7",   name:"Asesoría de imagen",                                  price:0,     dur:60,  active:true },
];

// Ajuste de precios programado (precios.js). Devuelve la lista nueva de un
// servicio ("Desde el 1 de diciembre · $25.000 · Martes $18.000") o null si no
// cambia o ya rige.
const proximoPrecio = (s, upd) => {
  const P = window.JoxePrecios;
  if (!P || !P.isPending(upd) || !upd.services?.[s.id]) return null;
  const n = P.serviceOn(s, upd.from, upd);
  return {
    nombre: n.name !== s.name ? n.name : null,
    texto: [formatServicePrice(n), ...dayPriceLabels(n)].join(" · "),
  };
};

// Aviso de nuevos precios en la sección de servicios.
const AvisoPrecios = ({ upd }) => {
  const P = window.JoxePrecios;
  if (!P || !P.isPending(upd) || upd.notice === false) return null;
  return (
    <div role="note" style={{
      marginTop: 32, maxWidth: 360, padding: "18px 20px",
      background: "var(--noir)", color: "var(--ivory)",
      boxShadow: "0 18px 40px -24px rgba(12,12,12,0.6)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <span aria-hidden="true" style={{
          width: 8, height: 8, borderRadius: "50%", background: "var(--bronze)", flexShrink: 0,
        }} />
        <Mono style={{ color: "var(--bronze)", fontSize: 10 }}>
          Nuevos precios · {P.fechaLarga(upd.from)}
        </Mono>
      </div>
      <p style={{ fontFamily: "var(--sans)", fontSize: 14, lineHeight: 1.6, margin: 0, opacity: 0.85 }}>
        {P.noticeText(upd)}
      </p>
    </div>
  );
};

// Tarifa de temporada (precios.js): fechas exactas con precio especial en
// algunos servicios. Se muestra mientras quede alguna de esas fechas.
const AvisoTemporada = ({ services }) => {
  const P = window.JoxePrecios;
  if (!P?.temporadasProximas) return null;
  return P.temporadasProximas().map((t) => {
    const items = Object.entries(t.precios)
      .map(([id, precio]) => ({ s: services.find(s => s.id === id), precio }))
      .filter(x => x.s);
    if (!items.length) return null;
    return (
      <div key={t.fechas.join()} role="note" style={{
        marginTop: 32, maxWidth: 360, padding: "18px 20px",
        background: "var(--noir)", color: "var(--ivory)",
        boxShadow: "0 18px 40px -24px rgba(12,12,12,0.6)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <span aria-hidden="true" style={{
            width: 8, height: 8, borderRadius: "50%", background: "var(--bronze)", flexShrink: 0,
          }} />
          <Mono style={{ color: "var(--bronze)", fontSize: 10 }}>Tarifa de temporada</Mono>
        </div>
        <p style={{ fontFamily: "var(--sans)", fontSize: 14, lineHeight: 1.6, margin: "0 0 10px", opacity: 0.85 }}>
          El {P.fechasLargas(t.fechas)} estos servicios tienen precio especial:
        </p>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, fontFamily: "var(--sans)", fontSize: 14 }}>
          {items.map(({ s, precio }) => (
            <li key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "4px 0" }}>
              <span style={{ opacity: 0.85 }}>{s.name}</span>
              <span style={{ color: "var(--bronze)", whiteSpace: "nowrap" }}>{formatPrice(precio)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  });
};

// Sin los precios por día que están en pausa hoy (precios.js, ej. martes de diciembre).
const vigentesHoy = (list) =>
  window.JoxePrecios ? list.map(s => window.JoxePrecios.sinPausas(s)) : list;

const Services = ({ num = "01" }) => {
  const [services, setServices] = React.useState(() => vigentesHoy(FALLBACK_SERVICES));
  const [priceUpdate, setPriceUpdate] = React.useState(null);
  const [activa, setActiva] = React.useState(0);
  const lista = React.useRef(null);
  const apuntando = React.useRef(false);

  React.useEffect(() => {
    fetch("/api/catalog")
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        if (data.services?.length) setServices(vigentesHoy(data.services));
        if (data.priceUpdate) setPriceUpdate(data.priceUpdate);
      })
      .catch(() => {});
  }, []);

  // La ficha (solo escritorio) sigue a la fila que cruza la línea de
  // lectura, un poco por encima del centro de la pantalla. Si el cursor está
  // sobre la lista manda el cursor, y el scroll no la cambia bajo la mano.
  React.useEffect(() => {
    const M = window.JoxeMovimiento;
    if (!M || !lista.current) return;
    const escritorio = window.matchMedia("(min-width: 901px)");
    let frame = null;
    const medir = () => {
      frame = null;
      if (apuntando.current || !escritorio.matches || !lista.current) return;
      const filas = Array.from(lista.current.querySelectorAll("[data-fila]"))
        .map(el => el.getBoundingClientRect());
      const i = M.filaActiva(filas, window.innerHeight * 0.45);
      if (i >= 0) setActiva(i);
    };
    const programar = () => { if (frame == null) frame = requestAnimationFrame(medir); };
    programar();
    window.addEventListener("scroll", programar, { passive: true });
    window.addEventListener("resize", programar);
    return () => {
      window.removeEventListener("scroll", programar);
      window.removeEventListener("resize", programar);
      if (frame != null) cancelAnimationFrame(frame);
    };
  }, [services]);

  // Precio especial de hoy (hora de Colombia), si el servicio lo tiene.
  const claveHoy = window.JoxeMovimiento ? window.JoxeMovimiento.diaBogota() : null;
  const hoy = claveHoy ? { clave: claveHoy, nombre: DAY_NAMES[claveHoy] } : null;

  return (
    <section id="servicios" style={{
      background: "var(--ivory)", color: "var(--noir)",
      padding: "120px 64px",
    }} className="section">
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 2fr", gap: 80,
        maxWidth: 1400, margin: "0 auto",
      }} className="services-grid">
        <div>
          <Rotulo style={{ color: "var(--bronze)" }}>{num} · Servicios</Rotulo>
          <h2 data-mv="lineas" style={{
            fontFamily: "var(--display)", fontWeight: 400,
            fontSize: "clamp(40px, 4.5vw, 64px)", lineHeight: 1.05,
            margin: "24px 0 32px", letterSpacing: "-0.01em",
          }}>
            <L>Precios claros.</L>
            <L><em style={{ color: "var(--bronze)" }}>Sin sorpresas.</em></L>
          </h2>
          <p data-mv="sube" style={{
            fontFamily: "var(--sans)", fontSize: 15, lineHeight: 1.6,
            opacity: 0.7, maxWidth: 340, marginBottom: 40,
          }}>
            La consulta inicial siempre es gratis. Te contamos qué
            necesita tu cabello antes de tocarlo.
          </p>
          <p data-mv="sube" style={{
            fontFamily: "var(--sans)", fontSize: 13, lineHeight: 1.6,
            opacity: 0.5, maxWidth: 340,
          }}>
            Los precios pueden variar según largo, densidad y estado del cabello.
            Te confirmamos el valor exacto en la consulta.
          </p>
          <AvisoPrecios upd={priceUpdate} />
          <AvisoTemporada services={services} />
          {window.FichaServicio && (
            <FichaServicio servicios={services} activa={activa} hoy={hoy}
              precio={formatServicePrice} dias={dayPriceLabels} />
          )}
        </div>
        <div>
          <div ref={lista} style={{ display: "flex", flexDirection: "column" }}
            onMouseLeave={() => { apuntando.current = false; }}>
            {services.map((item, i) => {
              const hoyPrecio = hoy && Number(item.dayPrices?.[hoy.clave]) > 0;
              return (
                <div key={item.id || i} data-fila
                  className={"srv-fila" + (i === activa ? " activa" : "")}
                  onMouseEnter={() => { apuntando.current = true; setActiva(i); }}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: 32, padding: "28px 0",
                    alignItems: "baseline",
                  }}>
                  <span className="srv-regla" data-mv="traza" aria-hidden="true"
                    style={i === 0 ? { background: "rgba(20,18,18,0.15)" } : undefined} />
                  <div data-mv="sube">
                    <h3 style={{
                      fontFamily: "var(--display)", fontWeight: 400,
                      fontSize: 28, margin: "0 0 10px", letterSpacing: "-0.01em",
                    }}>{item.name}</h3>
                    {item.dur > 0 && (
                      <Mono style={{ color: "var(--bronze)", fontSize: 10 }}>
                        {formatDur(item.dur)}
                      </Mono>
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{
                      fontFamily: "var(--sans)", fontSize: 20,
                      fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
                      letterSpacing: "-0.01em",
                    }}><Odometro texto={formatServicePrice(item)} /></div>
                    {dayPriceLabels(item).map(label => (
                      <Mono key={label} style={{ color: "var(--bronze)", fontSize: 10, display: "block", marginTop: 8 }}>
                        {label}{hoyPrecio && label.startsWith(hoy.nombre) ? " · hoy" : ""}
                      </Mono>
                    ))}
                    {(() => {
                      const prox = proximoPrecio(item, priceUpdate);
                      return prox && (
                        <div style={{
                          fontFamily: "var(--sans)", fontSize: 12, lineHeight: 1.45,
                          marginTop: 10, opacity: 0.7, maxWidth: 240, marginLeft: "auto",
                        }}>
                          Desde el {window.JoxePrecios.fechaLarga(priceUpdate.from)}:{" "}
                          {prox.nombre && <>{prox.nombre}, </>}
                          <strong style={{ fontWeight: 500 }}>{prox.texto}</strong>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
            <div style={{ position: "relative", height: 1 }}>
              <span className="srv-regla" data-mv="traza" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ——————————————————————————————————————————————
// GALERÍA
// ——————————————————————————————————————————————
// Trabajos reales del salón. Las fotos del bloque de arriba no llevan nombre
// de servicio porque nadie lo ha confirmado; las de GALLERY_MORE sí.
// Las fotos tienen dos anchos (600 y 1200 px) y los videos van sin audio.
// Si las dos listas quedan vacías la galería no se pinta y el menú, el hero
// y el footer no la enlazan.
const GALLERY_VIDEOS = [
  { src: "/assets/trabajos/corte.mp4", poster: "/assets/trabajos/corte.webp",
    alt: "Joxe haciendo un corte de principio a fin" },
  { src: "/assets/trabajos/diseno.mp4", poster: "/assets/trabajos/diseno.webp",
    alt: "Diseño con navaja en la nuca, sobre pelo rizado" },
];
const GALLERY_PHOTOS = [
  { name: "trabajo-1", alt: "Corte terminado visto desde atrás, con degradado en la nuca" },
  { name: "trabajo-2", alt: "Corte terminado visto de perfil, con degradado alto" },
  { name: "trabajo-3", alt: "Pelo rizado con degradado, visto de perfil" },
  { name: "trabajo-4", alt: "Corte con volumen arriba y degradado en la nuca" },
];
// Fotos y videos que Joxe mandó por WhatsApp. El nombre de cada corte lo
// escribió él. Los que tienen `video` se pintan con GalleryVideo.
const gv = (video, label, cat, alt) => ({
  name: video, video: `/assets/trabajos/${video}.mp4`,
  poster: `/assets/trabajos/${video}.webp`, label, cat, alt,
});
const GALLERY_MORE = [
  { name: "trabajo-5", label: "Balayage rubio", cat: "color", alt: "Pelo largo con balayage rubio, visto desde atrás" },
  { name: "trabajo-6", label: "Dragón fade", cat: "barberia", alt: "Dragón fade visto de perfil, sobre pelo negro" },
  gv("mechas-violetas", "Mechas violetas", "color", "Pelo largo con mechas violetas, de espaldas y luego de frente"),
  { name: "trabajo-8", label: "Taper fade con diseño", cat: "barberia", alt: "Taper fade con un diseño de líneas en la nuca" },
  { name: "trabajo-7", label: "Corte bob", cat: "cortes", alt: "Corte bob castaño visto desde atrás" },
  { name: "trabajo-10", label: "Taper fade clásico", cat: "barberia", alt: "Taper fade clásico visto de perfil" },
  gv("wolf-cut", "Wolf cut", "cortes", "Clienta mostrando su wolf cut, sentada en la silla"),
  { name: "trabajo-12", label: "Dragón fade doble V", cat: "barberia", alt: "Dragón fade con doble V en la nuca" },
  { name: "trabajo-11", label: "Color global difuminado", cat: "color", alt: "Color global difuminado en tonos claros, con gafas oscuras" },
  gv("bob-long", "Bob long", "cortes", "Bob long liso a la altura del cuello, visto de perfil"),
  { name: "trabajo-14", label: "High taper fade", cat: "barberia", alt: "High taper fade visto de perfil" },
  gv("keratina", "Color y keratina, antes y después", "color", "Pelo largo con canas antes del color, y el resultado con color y keratina"),
  { name: "trabajo-16", label: "Mohicano texturizado", cat: "barberia", alt: "Mohicano texturizado con degradado, de perfil" },
  { name: "trabajo-9", label: "Wolf cut", cat: "cortes", alt: "Wolf cut en pelo negro, visto de espaldas" },
  gv("ondulado", "Ondulado permanente", "color", "Pelo rizado con ondulado permanente y degradado, visto desde varios ángulos"),
  { name: "trabajo-18", label: "Taper fade con diseño", cat: "barberia", alt: "Taper fade con diseño en la nuca" },
  { name: "trabajo-13", label: "Bob long", cat: "cortes", alt: "Bob long liso a la altura del cuello, de perfil" },
  { name: "trabajo-19", label: "Corte mullet", cat: "cortes", alt: "Corte mullet en pelo negro, de perfil" },
  gv("mullet-diseno", "Long mullet con diseño", "cortes", "Long mullet con un diseño de navaja al costado, de perfil"),
  { name: "trabajo-20", label: "Low dragón fade", cat: "barberia", alt: "Low dragón fade visto de perfil" },
  { name: "trabajo-17", label: "Corte bob", cat: "cortes", alt: "Corte bob castaño visto de perfil" },
  { name: "trabajo-21", label: "Taper fade texturizado", cat: "barberia", alt: "Taper fade con el pelo texturizado arriba" },
  { name: "trabajo-22", label: "Low fade moderno", cat: "barberia", alt: "Low fade moderno visto de perfil" },
  { name: "trabajo-15", label: "Color y keratina", cat: "color", alt: "Pelo largo castaño claro después de color y keratina" },
  { name: "trabajo-23", label: "Taper fade con diseño", cat: "barberia", alt: "Taper fade con diseño de rayas en la nuca" },
  { name: "trabajo-24", label: "Low fade", cat: "barberia", alt: "Low fade visto de perfil" },
];
const GALLERY_CATS = [
  ["todos", "Todos"], ["barberia", "Barbería"], ["cortes", "Cortes"], ["color", "Color y tratamientos"],
];
const GALLERY_MORE_INICIAL = 8;
const HAS_GALLERY = GALLERY_VIDEOS.length + GALLERY_PHOTOS.length + GALLERY_MORE.length > 0;

// Se reproduce solo mientras está en pantalla. Con movimiento reducido no
// arranca solo: muestra el póster y los controles.
const GalleryVideo = ({ src, poster, alt, className = "" }) => {
  const ref = React.useRef(null);
  const quieto = React.useMemo(
    () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);
  React.useEffect(() => {
    const v = ref.current;
    if (!v || quieto || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [quieto]);
  return (
    <div className={`trab-celda trab-video ${className}`}>
      <video ref={ref} src={src} poster={poster} aria-label={alt}
        muted loop playsInline preload="none" controls={quieto} />
    </div>
  );
};

const Gallery = ({ num = "02" }) => {
  if (!HAS_GALLERY) return null;
  const [v1, v2] = GALLERY_VIDEOS;
  return (
    <section id="galeria" style={{
      background: "var(--noir)", color: "var(--ivory)",
      padding: "120px 64px",
    }} className="section">
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ marginBottom: 64 }}>
          <Mono style={{ color: "var(--bronze)" }}>{num} · Trabajos reales</Mono>
          <h2 data-mv="lineas" style={{
            fontFamily: "var(--display)", fontWeight: 400,
            fontSize: "clamp(40px, 4.5vw, 64px)", lineHeight: 1.05,
            margin: "24px 0 0", letterSpacing: "-0.01em",
          }}>
            El resultado habla.<br />
            <em style={{ color: "var(--bronze)" }}>Hecho aquí, en la silla.</em>
          </h2>
        </div>

        <div className="trab-grid" data-mv="grupo">
          {v1 && <GalleryVideo {...v1} className="trab-v1" />}
          {GALLERY_PHOTOS.map(p => (
            <div key={p.name} className="trab-celda">
              <img src={`/assets/trabajos/${p.name}-600.webp`}
                srcSet={`/assets/trabajos/${p.name}-600.webp 600w, /assets/trabajos/${p.name}-1200.webp 1200w`}
                sizes="(max-width: 900px) 50vw, 25vw"
                alt={p.alt} loading="lazy" decoding="async" />
            </div>
          ))}
          {v2 && <GalleryVideo {...v2} className="trab-v2" />}
        </div>

        {GALLERY_MORE.length > 0 && <GalleryMore />}
      </div>
    </section>
  );
};

// Muro con el resto de los trabajos, filtrable por tipo. Arranca con unas
// pocas fotos para no alargar el home; el botón muestra las demás.
const GalleryMore = () => {
  const [cat, setCat] = React.useState("todos");
  const [todas, setTodas] = React.useState(false);
  const lista = cat === "todos" ? GALLERY_MORE : GALLERY_MORE.filter(p => p.cat === cat);
  const visibles = todas ? lista : lista.slice(0, GALLERY_MORE_INICIAL);
  const cats = GALLERY_CATS.filter(([id]) => id === "todos" || GALLERY_MORE.some(p => p.cat === id));
  const elegir = (id) => { setCat(id); setTodas(false); };
  return (
    <div style={{ marginTop: 96 }}>
      <div className="trab-mas-cab">
        <h3 style={{
          fontFamily: "var(--display)", fontWeight: 400, fontSize: 32,
          margin: 0, letterSpacing: "-0.01em",
        }}>Más trabajos</h3>
        <div role="group" aria-label="Filtrar por tipo" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {cats.map(([id, label]) => (
            <button key={id} onClick={() => elegir(id)} aria-pressed={cat === id}
              className={`trab-filtro${cat === id ? " activo" : ""}`}>{label}</button>
          ))}
        </div>
      </div>

      <div className="trab-mas">
        {visibles.map(p => (
          <figure key={p.name} style={{ margin: 0 }}>
            {p.video ? (
              <GalleryVideo src={p.video} poster={p.poster} alt={p.alt} />
            ) : (
              <div className="trab-celda" style={{ aspectRatio: "3 / 4" }}>
                <img src={`/assets/trabajos/${p.name}-600.webp`}
                  srcSet={`/assets/trabajos/${p.name}-600.webp 600w, /assets/trabajos/${p.name}-1200.webp 1200w`}
                  sizes="(max-width: 900px) 50vw, 25vw"
                  alt={p.alt} loading="lazy" decoding="async" />
              </div>
            )}
            <figcaption className="trab-nombre">{p.label}</figcaption>
          </figure>
        ))}
      </div>

      {lista.length > GALLERY_MORE_INICIAL && (
        <button onClick={() => setTodas(!todas)} className="trab-ver">
          {todas ? "Ver menos" : `Ver los ${lista.length} trabajos`}
        </button>
      )}
    </div>
  );
};

// ——————————————————————————————————————————————
// TESTIMONIOS
// ——————————————————————————————————————————————


// ——————————————————————————————————————————————
// RESEÑAS
// Alimentadas por /api/reviews. Solo llegan aquí las que el salón aprobó
// desde el panel, y solo puede escribirlas quien tuvo una cita completada.
// Si todavía no hay ninguna aprobada, la sección no se pinta.
// ——————————————————————————————————————————————
const StarRow = ({ value, size = 15, color = "var(--bronze)" }) => (
  <div style={{ display: "inline-flex", gap: 2 }} aria-label={`${value} de 5 estrellas`}>
    {[1, 2, 3, 4, 5].map(n => (
      <svg key={n} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
        fill={n <= value ? color : "none"} stroke={color}
        strokeWidth="1.2" opacity={n <= value ? 1 : 0.3}>
        <path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.45l-5.81 3.05 1.11-6.47-4.7-4.58 6.5-.95z" />
      </svg>
    ))}
  </div>
);

const reviewDate = (ms) => {
  try {
    return new Date(ms).toLocaleDateString("es-CO", {
      day: "numeric", month: "long", year: "numeric",
    });
  } catch { return ""; }
};

// "hace 3 días", "hace 2 semanas"... La fecha exacta queda en el title.
const reviewAgo = (ms) => {
  if (!ms) return "";
  const dias = Math.floor((Date.now() - ms) / 86400000);
  if (dias < 1) return "hoy";
  if (dias < 2) return "ayer";
  try {
    const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
    if (dias < 7) return rtf.format(-dias, "day");
    if (dias < 30) return rtf.format(-Math.floor(dias / 7), "week");
    if (dias < 365) return rtf.format(-Math.floor(dias / 30), "month");
    return rtf.format(-Math.floor(dias / 365), "year");
  } catch { return reviewDate(ms); }
};

// La reseña que va en grande: la de mejor nota y, entre esas, la de texto más
// completo hasta FEATURED_IDEAL caracteres; las más largas pierden puntos
// para que la cita no se coma la sección. Empate: la más reciente, porque la
// lista ya viene ordenada así.
const FEATURED_IDEAL = 220;

const pickFeatured = (reviews) => {
  let best = null, bestScore = -1;
  for (const r of reviews) {
    const len = (r.text || "").trim().length;
    if (len < 12) continue;
    const fit = len <= FEATURED_IDEAL ? len : FEATURED_IDEAL - (len - FEATURED_IDEAL);
    const score = r.rating * 1000 + Math.max(fit, 0);
    if (score > bestScore) { best = r; bestScore = score; }
  }
  return best;
};

const LONG_TEXT = 220;

const Monogram = ({ name, dark }) => (
  <span aria-hidden="true" style={{
    width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    background: dark ? "rgba(194,158,102,0.18)" : "rgba(194,158,102,0.16)",
    color: dark ? "var(--bronze)" : "#8a6b3c",
    fontFamily: "var(--display)", fontSize: 17, lineHeight: 1,
  }}>
    {(name || "?").trim().charAt(0).toUpperCase()}
  </span>
);

const ReviewAuthor = ({ r, dark }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <Monogram name={r.name} dark={dark} />
    <div style={{ minWidth: 0 }}>
      <div style={{ fontFamily: "var(--sans)", fontSize: 14, letterSpacing: "0.03em" }}>{r.name}</div>
      <div style={{ fontFamily: "var(--sans)", fontSize: 12, opacity: 0.5, marginTop: 2 }}
        title={reviewDate(r.createdAt)}>
        {[r.service, reviewAgo(r.createdAt)].filter(Boolean).join(" · ")}
      </div>
    </div>
  </div>
);

const ReviewReply = ({ text, dark }) => (
  <div style={{
    background: dark ? "rgba(245,241,234,0.06)" : "rgba(194,158,102,0.1)",
    padding: "14px 16px",
  }}>
    <Mono style={{ fontSize: 9, color: dark ? "var(--bronze)" : "#8a6b3c" }}>Respuesta de JOXE</Mono>
    <p style={{
      fontFamily: "var(--sans)", fontSize: 14, lineHeight: 1.6,
      margin: "6px 0 0", opacity: 0.75,
    }}>{text}</p>
  </div>
);

const ReviewCard = ({ r }) => {
  const [open, setOpen] = React.useState(false);
  const long = (r.text || "").length > LONG_TEXT;
  return (
    <article className="rv-card">
      <ReviewAuthor r={r} />
      {r.text && (
        <div>
          <div style={{ marginBottom: 10 }}><StarRow value={r.rating} size={13} /></div>
          <p className={long && !open ? "rv-clamp" : ""} style={{
            fontFamily: "var(--display)", fontSize: 18, lineHeight: 1.55,
            margin: 0, letterSpacing: "-0.01em",
          }}>
            {r.text}
          </p>
          {long && (
            <button onClick={() => setOpen(o => !o)} className="rv-mas">
              {open ? "Leer menos" : "Leer más"}
            </button>
          )}
        </div>
      )}
      {!r.text && <StarRow value={r.rating} size={13} />}
      {r.reply?.text && <ReviewReply text={r.reply.text} />}
    </article>
  );
};

const FeaturedReview = ({ r }) => (
  <figure className="rv-destacada" data-mv="sube" style={{
    margin: 0, background: "var(--noir)", color: "var(--ivory)",
    padding: "clamp(32px, 4.5vw, 64px)", position: "relative", overflow: "hidden",
    display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 36,
  }}>
    <span aria-hidden="true" style={{
      position: "absolute", top: -40, right: 24,
      fontFamily: "var(--display)", fontSize: 260, lineHeight: 1,
      color: "var(--bronze)", opacity: 0.16, pointerEvents: "none",
    }}>&ldquo;</span>
    <div style={{ position: "relative" }}>
      <div data-mv="estrellas"><StarRow value={r.rating} size={16} /></div>
      <blockquote style={{
        margin: "28px 0 0", fontFamily: "var(--display)", fontWeight: 400,
        fontSize: r.text.length > 140 ? "clamp(20px, 1.9vw, 28px)" : "clamp(24px, 2.5vw, 36px)",
        lineHeight: 1.35, letterSpacing: "-0.01em",
      }}>
        {r.text}
      </blockquote>
    </div>
    <figcaption style={{ position: "relative", display: "flex", flexDirection: "column", gap: 20 }}>
      <ReviewAuthor r={r} dark />
      {r.reply?.text && <ReviewReply text={r.reply.text} dark />}
    </figcaption>
  </figure>
);

// Promedio y cuántas reseñas tiene cada nota. Las barras vienen con su ancho
// final; el motor (data-mv="barras") las hace crecer al entrar en pantalla.
const ReviewSummary = ({ data }) => {
  const counts = [5, 4, 3, 2, 1].map(n => ({
    n, c: data.reviews.filter(r => r.rating === n).length,
  }));
  const max = Math.max(1, ...counts.map(x => x.c));
  return (
    <div className="rv-resumen" style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <div data-mv="sube" style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{
          fontFamily: "var(--display)", fontSize: 88, lineHeight: 1,
          letterSpacing: "-0.03em",
        }}>
          <Odometro texto={data.avg.toLocaleString("es-CO", { minimumFractionDigits: 1 })} />
        </div>
        <div>
          <div data-mv="estrellas"><StarRow value={Math.round(data.avg)} size={18} /></div>
          <div style={{ fontFamily: "var(--sans)", fontSize: 13, opacity: 0.55, marginTop: 8 }}>
            {data.count} {data.count === 1 ? "reseña verificada" : "reseñas verificadas"}
          </div>
        </div>
      </div>
      <ul data-mv="barras" aria-label="Reseñas por nota" style={{
        listStyle: "none", margin: 0, padding: 0,
        display: "flex", flexDirection: "column", gap: 10, maxWidth: 420,
      }}>
        {counts.map(({ n, c }) => (
          <li key={n} style={{
            display: "grid", gridTemplateColumns: "28px 1fr 24px", alignItems: "center", gap: 12,
            fontFamily: "var(--sans)", fontSize: 12,
          }}>
            <span style={{ opacity: 0.6 }}>{n} ★</span>
            <span style={{ height: 4, background: "rgba(20,18,18,0.08)", display: "block" }}>
              <span className="mv-barra" style={{
                display: "block", height: "100%", width: `${(c / max) * 100}%`,
                background: "var(--bronze)",
              }} />
            </span>
            <span style={{ opacity: c ? 0.7 : 0.3, textAlign: "right" }}>{c}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// Entrada a /resena sin link: el cliente se identifica con su cédula.
// "solo" la pinta como franja ancha cuando no hay más tarjetas al lado.
const ReviewInvite = ({ solo }) => (
  <aside className={`rv-card rv-invita${solo ? " rv-invita-solo" : ""}`}>
    <div>
      <h3 style={{
        fontFamily: "var(--display)", fontWeight: 400, fontSize: 26,
        lineHeight: 1.2, margin: 0, letterSpacing: "-0.01em",
      }}>
        ¿Viniste hace poco?<br />
        <em style={{ color: "#8a6b3c" }}>Cuéntanos cómo te fue.</em>
      </h3>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
      <p style={{
        fontFamily: "var(--sans)", fontSize: 13, lineHeight: 1.6,
        margin: 0, opacity: 0.65,
      }}>
        Solo puede dejar reseña quien tuvo una cita atendida en el salón.
        Identifícate con tu cédula y buscamos tu última visita. También te
        enviamos el enlace por WhatsApp y lo encuentras en tu cuenta.
      </p>
      <a href="/resena" style={{
        background: "var(--bronze)", color: "var(--ivory)",
        border: "1px solid var(--bronze)", textDecoration: "none",
        padding: "14px 28px",
        fontFamily: "var(--sans)", fontSize: 12,
        letterSpacing: "0.2em", textTransform: "uppercase",
      }}>
        Deja tu reseña
      </a>
    </div>
  </aside>
);

const PAGE = 6;

const Reviews = ({ data, num = "03" }) => {
  const [showAll, setShowAll] = React.useState(false);
  const [service, setService] = React.useState("");

  if (!data || !data.count) return null;

  const featured = pickFeatured(data.reviews);
  const rest = data.reviews.filter(r => r !== featured);

  // Los chips solo valen la pena con varias reseñas y más de un servicio.
  const services = [...new Set(rest.map(r => r.service).filter(Boolean))];
  const showChips = rest.length >= 4 && services.length >= 2;
  const filtered = service ? rest.filter(r => r.service === service) : rest;
  const visible = showAll ? filtered : filtered.slice(0, PAGE);

  const chip = (value, label) => {
    const on = service === value;
    return (
      <button key={label} onClick={() => { setService(value); setShowAll(false); }}
        aria-pressed={on} className={`rv-chip${on ? " on" : ""}`}>
        {label}
      </button>
    );
  };

  return (
    <section id="resenas" style={{
      background: "var(--ivory)", color: "var(--noir)",
      padding: "120px 64px",
    }} className="section">
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <Rotulo style={{ color: "var(--bronze)" }}>{num} · Reseñas</Rotulo>
        <h2 data-mv="lineas" style={{
          fontFamily: "var(--display)", fontWeight: 400,
          fontSize: "clamp(36px, 4vw, 58px)", lineHeight: 1.05,
          margin: "24px 0 56px", letterSpacing: "-0.01em",
        }}>
          <L>Lo que dicen</L>
          <L><em style={{ color: "var(--bronze)" }}>quienes ya vinieron.</em></L>
        </h2>

        <div className={`rv-top${featured ? "" : " rv-top-solo"}`}>
          <ReviewSummary data={data} />
          {featured && <FeaturedReview r={featured} />}
        </div>

        {showChips && (
          <div className="rv-chips" role="group" aria-label="Filtrar por servicio">
            {chip("", "Todas")}
            {services.map(s => chip(s, s))}
          </div>
        )}

        <div className={`rv-lista${visible.length ? "" : " rv-lista-solo"}`} data-mv="grupo">
          {visible.map(r => <ReviewCard key={r.id} r={r} />)}
          <ReviewInvite solo={!visible.length} />
        </div>

        {filtered.length > PAGE && !showAll && (
          <button onClick={() => setShowAll(true)} style={{
            marginTop: 32, background: "transparent",
            border: "1px solid rgba(20,18,18,0.25)", color: "var(--noir)",
            padding: "15px 32px", cursor: "pointer",
            fontFamily: "var(--sans)", fontSize: 12,
            letterSpacing: "0.2em", textTransform: "uppercase",
          }}>
            Ver las {filtered.length} reseñas
          </button>
        )}
      </div>
    </section>
  );
};

// ——————————————————————————————————————————————
// ACADEMIA — adelanto en el home
// ——————————————————————————————————————————————
// Solo se pinta cuando hay contenido publicado desde el panel. Sin cursos
// cargados no hay sección: el home no anuncia algo que todavía no existe.
// Es la única sección en bronce de toda la página. Va entre la galería (negra)
// y la ubicación (marfil), así que sin un color propio quedaba pegada a la de
// arriba: el tercer color de la marca la separa y de paso marca que aquí se
// vende algo distinto a los servicios de la silla.
const AcademyTeaser = ({ data, num = "04" }) => {
  const content = data?.enabled ? data.content : null;
  if (!content) return null;
  const courses = (content.courses || []).slice(0, 4);
  const includes = (content.includes || []).slice(0, 3);

  return (
    <section id="academia" style={{
      background: "var(--bronze)", color: "var(--noir)", padding: "120px 64px",
    }} className="section">
      <div style={{
        maxWidth: 1400, margin: "0 auto",
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: 72, alignItems: "start",
      }} className="services-grid">
        <div>
          <Rotulo style={{ color: "rgba(12,12,12,0.5)" }}>{num} · Academia</Rotulo>
          <h2 data-mv="lineas" style={{
            fontFamily: "var(--display)", fontWeight: 400,
            fontSize: "clamp(40px, 4.5vw, 64px)", lineHeight: 1.05,
            margin: "24px 0 32px", letterSpacing: "-0.01em",
          }}>
            {content.headline
              ? <L>{content.headline}</L>
              : <><L>Aprende el oficio</L><L><em>en la silla.</em></L></>}
          </h2>
          {content.intro && (
            <p data-mv="sube" style={{
              fontFamily: "var(--sans)", fontSize: 15, lineHeight: 1.75,
              color: "rgba(12,12,12,0.75)", maxWidth: 440, margin: "0 0 36px",
            }}>{content.intro}</p>
          )}
          <a href="/academia" data-mv="sube" style={{
            display: "inline-flex", alignItems: "center", gap: 12,
            background: "var(--noir)", color: "var(--ivory)",
            border: "1px solid var(--noir)",
            textDecoration: "none", padding: "16px 28px",
            fontFamily: "var(--sans)", fontSize: 12, letterSpacing: "0.2em",
            textTransform: "uppercase", transition: "all 0.25s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--noir)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "var(--noir)"; e.currentTarget.style.color = "var(--ivory)"; }}
          >
            Ver las clases →
          </a>
          {content.nextStart && (
            <div style={{
              marginTop: 24, fontFamily: "var(--sans)", fontSize: 13,
              color: "rgba(12,12,12,0.6)",
            }}>{content.nextStart}</div>
          )}
        </div>

        {/* Con un solo curso la lista de filas finas dejaba media pantalla en
            blanco. La ficha en negro sobre el bronce llena ese hueco y adelanta
            el temario, que es lo que de verdad convence a quien duda. */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {courses.map((c, i) => {
            const topics = (c.topics || []).slice(0, 8);
            const hidden = (c.topics || []).length - topics.length;
            return (
              <a key={c.id || i} href="/academia" className="ac-ficha" data-mv="sube" style={{
                display: "block", textDecoration: "none",
                background: "var(--noir)", color: "var(--ivory)",
                padding: "34px 36px", transition: "transform 0.25s, box-shadow 0.25s",
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow = "0 18px 40px rgba(12,12,12,0.28)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div className="ac-ficha-cab" style={{
                  display: "grid", gridTemplateColumns: "1fr auto", gap: 24,
                  alignItems: "baseline",
                }}>
                  <h3 style={{
                    fontFamily: "var(--display)", fontWeight: 400, fontSize: 28,
                    margin: 0, letterSpacing: "-0.01em",
                  }}>{c.name}</h3>
                  {c.price > 0 && (
                    <div style={{
                      fontFamily: "var(--sans)", fontSize: 18, color: "var(--bronze)",
                      fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
                    }}>{formatPrice(c.price, c.note)}</div>
                  )}
                </div>

                <Mono style={{ color: "var(--bronze)", fontSize: 10, display: "block", marginTop: 12 }}>
                  {[c.level, c.duration].filter(Boolean).join(" · ")}
                </Mono>

                {c.schedule && (
                  <div style={{
                    fontFamily: "var(--sans)", fontSize: 13, marginTop: 10,
                    color: "rgba(245,241,234,0.6)",
                  }}>{c.schedule}</div>
                )}

                {/* El temario entra en su orden, del manejo de las herramientas
                    al corte terminado, como avanza el curso. */}
                {topics.length > 0 && (
                  <div data-mv="grupo" data-mv-paso="0.045" style={{
                    display: "flex", flexWrap: "wrap", gap: 8, marginTop: 24,
                    paddingTop: 24, borderTop: "1px solid rgba(245,241,234,0.12)",
                  }}>
                    {topics.map((t, j) => (
                      <span key={j} style={{
                        fontFamily: "var(--sans)", fontSize: 11.5,
                        padding: "6px 12px", border: "1px solid rgba(245,241,234,0.18)",
                        color: "rgba(245,241,234,0.85)",
                      }}>{t}</span>
                    ))}
                    {hidden > 0 && (
                      <span style={{
                        fontFamily: "var(--sans)", fontSize: 11.5, padding: "6px 12px",
                        color: "var(--bronze)",
                      }}>+{hidden} temas más</span>
                    )}
                  </div>
                )}
              </a>
            );
          })}

          {includes.length > 0 && (
            <div style={{
              fontFamily: "var(--sans)", fontSize: 13, lineHeight: 1.6,
              color: "rgba(12,12,12,0.65)", paddingTop: 4,
            }}>
              Incluye: {includes.join(" · ")}
            </div>
          )}

          {/* La convocatoria de modelos va en segundo plano: sin fondo propio,
              solo un trazo sobre el bronce, para que no compita con los cursos
              pero quien no viene a estudiar encuentre su lugar. */}
          {data.models && (
            <a href="/modelos" className="ac-modelos" data-mv="sube" style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              gap: 20, flexWrap: "wrap", textDecoration: "none", color: "var(--noir)",
              border: "1px solid rgba(12,12,12,0.3)", padding: "22px 26px", marginTop: 8,
              transition: "background 0.25s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(12,12,12,0.06)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              <div>
                <div style={{
                  fontFamily: "var(--sans)", fontSize: 11, letterSpacing: "0.18em",
                  textTransform: "uppercase", color: "rgba(12,12,12,0.55)",
                }}>¿No vienes a estudiar?</div>
                <div style={{
                  fontFamily: "var(--display)", fontSize: 22, marginTop: 8,
                  letterSpacing: "-0.01em",
                }}>Sé modelo: corte gratis, supervisado.</div>
              </div>
              <span style={{
                fontFamily: "var(--sans)", fontSize: 12, letterSpacing: "0.18em",
                textTransform: "uppercase", whiteSpace: "nowrap",
              }}>Quiero ser modelo →</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
};

// ——————————————————————————————————————————————
// MAPA DE UBICACIÓN
// ——————————————————————————————————————————————
// Coordenadas del salón, las mismas del mapa embebido.
const SALON_COORD = { lat: 4.5808563, lng: -74.2037333 };

const LocationMap = ({ num = "05" }) => (
  <section id="ubicacion" style={{ background: "var(--ivory)", color: "var(--noir)" }}>
    <div className="ubi-cab" style={{
      maxWidth: 1400, margin: "0 auto",
      padding: "80px 64px 40px",
      display: "flex", justifyContent: "space-between",
      alignItems: "flex-end", flexWrap: "wrap", gap: 24,
    }}>
      <div>
        <Rotulo style={{ color: "var(--bronze)" }}>{num} · Ubicación</Rotulo>
        <h2 data-mv="lineas" style={{
          fontFamily: "var(--display)", fontWeight: 400,
          fontSize: "clamp(32px, 3.5vw, 52px)", lineHeight: 1.05,
          margin: "20px 0 0", letterSpacing: "-0.01em",
        }}>
          <L>Nos encontrarás</L>
          <L><em style={{ color: "var(--bronze)" }}>en San Mateo, Soacha.</em></L>
        </h2>
      </div>
      <a
        href="https://www.google.com/maps/place/Joxe+Asesores+De+Imagen/@4.5808563,-74.2037333,17.61z/"
        target="_blank" rel="noopener noreferrer"
        style={{
          display: "inline-flex", alignItems: "center", gap: 10,
          color: "var(--noir)", textDecoration: "none",
          fontFamily: "var(--sans)", fontSize: 13, letterSpacing: "0.15em",
          textTransform: "uppercase", padding: "14px 0",
          borderBottom: "1px solid var(--noir)",
        }}
      >
        Abrir en Google Maps ↗
      </a>
    </div>
    <div data-mv="mapa" style={{ width: "100%", height: "480px", position: "relative" }}>
      <iframe
        src={`https://maps.google.com/maps?q=${SALON_COORD.lat},${SALON_COORD.lng}&hl=es&z=17&output=embed`}
        width="100%" height="100%"
        style={{ border: 0, display: "block", filter: "grayscale(20%) contrast(1.05)" }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Ubicación JOXE Asesores de Imagen"
      />
      {/* Marcas de esquina y coordenadas: el mismo lenguaje del croquis. */}
      {[["top", "left", "M1 15V1H15"], ["top", "right", "M1 1H15V15"],
        ["bottom", "left", "M1 1V15H15"], ["bottom", "right", "M1 15H15V1"]].map(([v, h, d]) => (
        <svg key={v + h} className="mapa-esq" viewBox="0 0 16 16" aria-hidden="true"
          style={{ [v]: 14, [h]: 14 }}><path d={d} /></svg>
      ))}
      <div className="mapa-coord" aria-hidden="true">
        {SALON_COORD.lat.toFixed(4)}° N · {Math.abs(SALON_COORD.lng).toFixed(4)}° O
      </div>
    </div>
  </section>
);

// ——————————————————————————————————————————————
// FOOTER
// ——————————————————————————————————————————————
const Footer = ({ hasAcademy, hasModels }) => (
  <footer style={{
    background: "var(--noir)", color: "var(--ivory)",
    padding: "80px 64px 32px", borderTop: "1px solid rgba(245,241,234,0.1)",
  }} className="section">
    <div style={{
      maxWidth: 1400, margin: "0 auto",
      display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48,
    }} className="footer-grid" data-mv="grupo">
      <div>
        <div style={{
          fontFamily: "var(--display)", fontSize: 36, letterSpacing: "0.2em",
          marginBottom: 20,
        }}>JOXE</div>
        <p style={{
          fontFamily: "var(--sans)", fontSize: 14, lineHeight: 1.6,
          opacity: 0.6, maxWidth: 320, margin: 0,
        }}>
          Asesores de imagen · Soacha, San Mateo.<br />
          Estudio de belleza con enfoque personalizado.
        </p>
      </div>
      <div>
        <Mono style={{ color: "var(--bronze)", display: "block", marginBottom: 18 }}>Navegación</Mono>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[["Conoce a Joxe", "/joxe"],
            ["Servicios", "/#servicios"],
            ...(HAS_GALLERY ? [["Galería", "/#galeria"]] : []),
            ...(hasAcademy ? [["Academia", "/academia"]] : []),
            ...(hasModels ? [["Sé modelo", "/modelos"]] : []),
            ["Mi cuenta", "Cuenta.html"]].map(([l, h]) => (
            <a key={h} href={h} style={{
              color: "var(--ivory)", textDecoration: "none",
              fontFamily: "var(--sans)", fontSize: 14, opacity: 0.75,
            }}>{l}</a>
          ))}
        </div>
      </div>
      <div>
        <Mono style={{ color: "var(--bronze)", display: "block", marginBottom: 18 }}>Contacto</Mono>
        <div style={{ display: "flex", flexDirection: "column", gap: 10,
          fontFamily: "var(--sans)", fontSize: 14, opacity: 0.75 }}>
          <span>+57 312 449 9862</span>
          <span>San Mateo, Soacha</span>
        </div>
      </div>
      <div>
        <Mono style={{ color: "var(--bronze)", display: "block", marginBottom: 18 }}>Social</Mono>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            ["Instagram", "#"],
            ["TikTok", "#"],
            ["WhatsApp", "https://wa.me/573124499862"],
          ].map(([s, href]) => (
            <a key={s} href={href} target="_blank" rel="noopener noreferrer" style={{
              color: "var(--ivory)", textDecoration: "none",
              fontFamily: "var(--sans)", fontSize: 14, opacity: 0.75,
            }}>{s} ↗</a>
          ))}
        </div>
      </div>
    </div>
    <div style={{
      maxWidth: 1400, margin: "80px auto 0", paddingTop: 24,
      borderTop: "1px solid rgba(245,241,234,0.1)",
      display: "flex", justifyContent: "space-between",
      fontFamily: "var(--sans)", fontSize: 12, opacity: 0.5, flexWrap: "wrap", gap: 12,
    }} className="footer-bottom">
      <span>© 2026 JOXE Asesores de Imagen</span>
      <a href="https://codebymike.net" target="_blank" rel="noopener noreferrer" style={{
        color: "var(--ivory)", textDecoration: "none", opacity: 0.5, display: "flex", alignItems: "center", gap: 8,
      }}>
        <span>Diseño:</span>
        <img src="/assets/codebymike-logo.svg" alt="codebymike" style={{ height: 28, width: "auto" }} />
      </a>
    </div>
  </footer>
);

// ——————————————————————————————————————————————
// WHATSAPP BLOB
// ——————————————————————————————————————————————
const WA_DEFAULT_NUMBER   = "573124499862";
const WA_DEFAULT_MSG      = "Escríbenos";
const WA_DEFAULT_CHAT_MSG = "";

const getWAConfig = () => {
  try {
    const stored = JSON.parse(localStorage.getItem("joxe_admin_v1") || "{}");
    return {
      number:  stored.whatsappNumber  || WA_DEFAULT_NUMBER,
      msg:     stored.whatsappMsg     || WA_DEFAULT_MSG,
      chatMsg: stored.whatsappChatMsg ?? WA_DEFAULT_CHAT_MSG,
    };
  } catch { return { number: WA_DEFAULT_NUMBER, msg: WA_DEFAULT_MSG, chatMsg: WA_DEFAULT_CHAT_MSG }; }
};

const useWAAvoid = (offset, size) => {
  const [away, setAway] = React.useState(false);
  React.useEffect(() => {
    let frame = null;
    const check = () => {
      frame = null;
      const right = window.innerWidth - offset;
      const bottom = window.innerHeight - offset;
      const zone = { left: right - size, right, top: bottom - size, bottom };
      const pad = 16;
      const hit = Array.from(document.querySelectorAll("[data-wa-avoid]")).some(el => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        return r.left < zone.right + pad && r.right > zone.left - pad &&
               r.top < zone.bottom + pad && r.bottom > zone.top - pad;
      });
      setAway(hit);
    };
    const schedule = () => { if (frame == null) frame = requestAnimationFrame(check); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
      if (frame != null) cancelAnimationFrame(frame);
    };
  }, [offset, size]);
  return away;
};

// ——————————————————————————————————————————————
// INVITACIÓN A DEJAR RESEÑA
// Va abajo a la izquierda: el blob de WhatsApp ocupa la derecha y los dos
// nunca deben cruzarse. No aparece al entrar sino cuando el visitante ya
// bajó un rato, para que se lea como sugerencia y no como pop-up. Se cierra
// y no vuelve a salir en 30 días (también al usarlo, para no insistirle a
// quien ya fue a opinar).
// ——————————————————————————————————————————————
const REVIEW_INVITE_KEY = "joxe_review_invite_hidden_until";
const REVIEW_INVITE_QUIET_MS = 30 * 24 * 3600 * 1000;

const reviewInviteSilenced = () => {
  try {
    const until = Number(localStorage.getItem(REVIEW_INVITE_KEY) || 0);
    return Number.isFinite(until) && Date.now() < until;
  } catch { return false; } // modo privado: se muestra igual, sin recordar nada
};

const silenceReviewInvite = () => {
  try {
    localStorage.setItem(REVIEW_INVITE_KEY, String(Date.now() + REVIEW_INVITE_QUIET_MS));
  } catch {}
};

const ReviewInviteBlob = () => {
  const [silenced, setSilenced] = React.useState(reviewInviteSilenced);
  const [shown, setShown] = React.useState(false);
  const [mobile, setMobile] = React.useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches
  );

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const onChange = e => setMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    if (silenced) return;
    // Una vez visible se queda: que aparezca y desaparezca al subir y bajar
    // sería más molesto que útil.
    const check = () => {
      if (window.scrollY > window.innerHeight * 1.5) {
        setShown(true);
        window.removeEventListener("scroll", check);
      }
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [silenced]);

  if (silenced) return null;

  const offset = mobile ? 18 : 28;
  const dismiss = () => { silenceReviewInvite(); setSilenced(true); };

  return (
    <div
      role="complementary"
      aria-label="Invitación a dejar una reseña"
      style={{
        position: "fixed",
        bottom: `calc(${offset}px + env(safe-area-inset-bottom, 0px))`,
        left: offset, zIndex: 9998,
        display: "flex", alignItems: "center", gap: mobile ? 10 : 14,
        // Nunca debe llegar hasta el blob de WhatsApp, que vive en la derecha.
        maxWidth: `calc(100vw - ${offset * 2 + (mobile ? 78 : 96)}px)`,
        background: "rgba(12,12,12,0.94)",
        border: "1px solid rgba(194,158,102,0.35)",
        borderRadius: 999,
        padding: mobile ? "10px 12px 10px 16px" : "13px 16px 13px 20px",
        boxShadow: "0 6px 28px rgba(12,12,12,0.28)",
        backdropFilter: "blur(10px)",
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(140%)",
        pointerEvents: shown ? "auto" : "none",
        transition: "opacity 0.45s ease, transform 0.5s cubic-bezier(.4,0,.2,1)",
      }}
    >
      <a href="/resena" onClick={silenceReviewInvite}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          textDecoration: "none", color: "var(--ivory)", minWidth: 0,
        }}>
        <span aria-hidden="true" style={{
          width: 7, height: 7, borderRadius: "50%",
          background: "var(--bronze)", flexShrink: 0,
        }} />
        <span style={{ minWidth: 0 }}>
          <span style={{
            display: "block", fontFamily: "var(--sans)",
            fontSize: mobile ? 12 : 13, fontWeight: 500,
            letterSpacing: "0.01em", whiteSpace: "nowrap",
            overflow: "hidden", textOverflow: "ellipsis",
          }}>
            ¿Ya te atendimos?
          </span>
          <span style={{
            display: "block", fontFamily: "var(--sans)",
            fontSize: mobile ? 11 : 12, opacity: 0.6, marginTop: 1,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>
            Cuéntanos cómo te fue
          </span>
        </span>
      </a>
      <button type="button" onClick={dismiss} aria-label="Cerrar la invitación"
        style={{
          flexShrink: 0, width: 24, height: 24, borderRadius: "50%",
          background: "transparent", border: "none", cursor: "pointer",
          color: "var(--ivory)", opacity: 0.45, fontSize: 15, lineHeight: 1,
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 0,
        }}>
        ×
      </button>
    </div>
  );
};

const WhatsAppBlob = () => {
  const [hovered, setHovered] = React.useState(false);
  const [mobile, setMobile] = React.useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches
  );
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const onChange = e => setMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const offset = mobile ? 18 : 28;
  const size = mobile ? 48 : 52;
  const away = useWAAvoid(offset, size);

  const cfg = getWAConfig();
  const url = cfg.chatMsg
    ? `https://wa.me/${cfg.number}?text=${encodeURIComponent(cfg.chatMsg)}`
    : `https://wa.me/${cfg.number}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      aria-hidden={away ? "true" : undefined}
      tabIndex={away ? -1 : 0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "fixed",
        bottom: `calc(${offset}px + env(safe-area-inset-bottom, 0px))`,
        right: offset, zIndex: 9999,
        display: "flex", alignItems: "center", gap: 10,
        background: "#25D366", color: "#fff",
        borderRadius: 999, textDecoration: "none",
        padding: mobile ? 12 : (hovered ? "14px 22px 14px 18px" : "14px"),
        boxShadow: "0 4px 24px rgba(37,211,102,0.35)",
        transition: "opacity 0.2s, transform 0.25s cubic-bezier(.4,0,.2,1), padding 0.25s cubic-bezier(.4,0,.2,1)",
        overflow: "hidden", whiteSpace: "nowrap",
        opacity: away ? 0 : 1,
        transform: away ? "translateY(160%)" : "none",
        pointerEvents: away ? "none" : "auto",
      }}
    >
      <svg width={mobile ? 22 : 24} height={mobile ? 22 : 24} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
      {hovered && !mobile && (
        <span style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 14,
          fontWeight: 500, letterSpacing: "0.03em",
        }}>
          {cfg.msg}
        </span>
      )}
    </a>
  );
};

Object.assign(window, {
  Nav, Hero, Marquee, Services, Gallery,
  LocationMap, Footer, Placeholder, Mono,
  WhatsAppBlob, AcademyTeaser, useAcademy,
  formatPrice, formatDur, StarRow,
});
