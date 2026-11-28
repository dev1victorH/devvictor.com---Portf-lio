import { describe, expect, it } from "vitest";
import { bookingReducer, canAdvance, demoProtocol, initialBooking, type BookingAction, type BookingState } from "../src/lib/booking";

const run = (actions: BookingAction[], from: BookingState = initialBooking) => actions.reduce(bookingReducer, from);

describe("demo de agendamento", () => {
  it("percorre os 4 passos até a confirmação", () => {
    const s = run([
      { type: "service", id: "combo" },
      { type: "next" },
      { type: "barber", id: "paulo" },
      { type: "next" },
      { type: "day", id: "sab" },
      { type: "time", value: "13:30" },
      { type: "next" },
    ]);
    expect(s).toEqual({ step: 3, service: "combo", barber: "paulo", day: "sab", time: "13:30" });
    expect(demoProtocol(s)).toMatch(/^PS-[0-9A-Z]{6}$/);
  });

  it("não avança sem escolher", () => {
    expect(canAdvance(initialBooking)).toBe(false);
    expect(run([{ type: "next" }]).step).toBe(0);
    const s = run([{ type: "service", id: "corte" }, { type: "next" }, { type: "barber", id: "soneli" }, { type: "next" }, { type: "day", id: "qui" }, { type: "next" }]);
    expect(s.step).toBe(2);
  });

  it("trocar o dia limpa o horário", () => {
    const s = run([{ type: "service", id: "corte" }, { type: "next" }, { type: "barber", id: "paulo" }, { type: "next" }, { type: "day", id: "qui" }, { type: "time", value: "09:00" }, { type: "day", id: "sex" }]);
    expect(s.time).toBeNull();
  });

  it("ignora horário antes de escolher o dia", () => {
    const s = run([{ type: "service", id: "corte" }, { type: "next" }, { type: "barber", id: "paulo" }, { type: "next" }, { type: "time", value: "09:00" }]);
    expect(s.time).toBeNull();
  });

  it("voltar e recomeçar", () => {
    const s = run([{ type: "service", id: "corte" }, { type: "next" }, { type: "back" }]);
    expect(s.step).toBe(0);
    expect(s.service).toBe("corte");
    expect(run([{ type: "restart" }], s)).toEqual(initialBooking);
  });

  it("protocolo é estável para as mesmas escolhas", () => {
    const s: BookingState = { step: 3, service: "barba", barber: "soneli", day: "sex", time: "15:00" };
    expect(demoProtocol(s)).toBe(demoProtocol({ ...s }));
  });
});
