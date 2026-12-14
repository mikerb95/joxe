import { test } from "node:test";
import assert from "node:assert/strict";
import "./precios.js";

const P = globalThis.JoxePrecios;

const services = [
  { id: "s2", name: "Corte hombre", price: 22000, dur: 60, dayPrices: { mar: 16000 } },
  { id: "s9", name: "Corte con barba", price: 27000, dur: 60, dayPrices: { mar: 20000 } },
  { id: "s6", name: "Keratina", price: 100000, dur: 240, note: "desde" },
  { id: "s13", name: "Tinturas", price: 0, dur: 60, quote: true },
];
const upd = {
  from: "2026-12-01", notice: true, message: "",
  services: {
    s2: { price: 25000, dayPrices: { mar: 18000 } },
    s9: { price: 30000, dayPrices: {} },
    s6: { name: "Keratina cirugía capilar", price: 120000 },
  },
};

test("antes de la fecha rige el precio actual", () => {
  // 2026-11-30 es lunes
  assert.equal(P.priceOn(services[0], "2026-11-30", upd).price, 22000);
  // 2026-11-24 es martes
  assert.equal(P.priceOn(services[0], "2026-11-24", upd).price, 16000);
});

test("desde la fecha rige el precio nuevo, con su martes", () => {
  assert.equal(P.priceOn(services[0], "2027-01-05", upd).price, 18000); // martes (diciembre va sin promo)
  assert.equal(P.priceOn(services[0], "2026-12-02", upd).price, 25000);
});

test("dayPrices vacío quita la promo de martes", () => {
  const r = P.priceOn(services[1], "2026-12-01", upd);
  assert.equal(r.price, 30000);
  assert.equal(r.day, null);
});

test("cambia el nombre y conserva la nota", () => {
  const s = P.serviceOn(services[2], "2026-12-05", upd);
  assert.equal(s.name, "Keratina cirugía capilar");
  assert.equal(s.note, "desde");
  assert.equal(s.dur, 240);
});

test("los de valoración no tienen precio", () => {
  assert.equal(P.priceOn(services[3], "2026-12-05", upd), null);
});

test("pendiente solo antes de la fecha, en hora de Colombia", () => {
  assert.equal(P.isPending(upd, "2026-11-30"), true);
  assert.equal(P.isPending(upd, "2026-12-01"), false);
  // 1 dic 03:00 UTC sigue siendo 30 nov en Bogotá
  assert.equal(P.todayCO(new Date("2026-12-01T03:00:00Z")), "2026-11-30");
});

test("settle aplica y borra la programación cuando llega la fecha", () => {
  const admin = { services, priceUpdate: upd };
  assert.equal(P.settle(admin, "2026-11-30"), admin);
  const done = P.settle(admin, "2026-12-01");
  assert.equal(done.priceUpdate, null);
  assert.equal(done.services[0].price, 25000);
  assert.deepEqual(done.services[1].dayPrices, {});
  assert.equal(done.services[3].quote, true);
});

test("sanitize descarta servicios inexistentes y valores raros", () => {
  const s = P.sanitize({
    from: "2026-12-01", notice: false,
    services: { s2: { price: "25000", dayPrices: { mar: "18000", xx: 5, lun: "" } }, zz: { price: 1 }, s9: {} },
  }, services);
  assert.deepEqual(s.services, { s2: { price: 25000, dayPrices: { mar: 18000 } } });
  assert.equal(s.notice, false);
  assert.equal(P.sanitize({ from: "mañana" }, services), null);
});

test("fecha larga", () => {
  assert.equal(P.fechaLarga("2026-12-01"), "1 de diciembre");
});

test("los martes de diciembre van sin promo y en enero vuelve", () => {
  const s = { id: "s2", name: "Corte hombre", price: 25000, dayPrices: { mar: 18000 } };
  assert.equal(P.priceOn(s, "2026-12-15").price, 25000); // martes
  assert.equal(P.priceOn(s, "2026-12-15").day, null);
  assert.equal(P.priceOn(s, "2026-12-29").price, 25000); // último martes del año
  assert.equal(P.priceOn(s, "2027-01-05").price, 18000); // primer martes de 2027
  assert.equal(P.priceOn(s, "2027-01-05").day, "mar");
  assert.equal(P.priceOn(s, "2026-11-24").price, 18000); // noviembre no cambia
});

test("sinPausas quita la promo de martes solo en diciembre", () => {
  const s = { id: "s2", price: 25000, dayPrices: { mar: 18000 } };
  assert.deepEqual(P.sinPausas(s, "2026-12-14").dayPrices, {});
  assert.equal(P.sinPausas(s, "2027-01-01"), s);
  assert.equal(P.pausado("2026-12-31", "mar"), true);
  assert.equal(P.pausado("2027-01-01", "mar"), false);
  assert.equal(P.pausado("2026-12-15", "lun"), false);
});
