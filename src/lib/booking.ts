/** Lógica pura da demo de agendamento (testável, sem React). */
export type BookingState = {
  step: 0 | 1 | 2 | 3;
  service: string | null;
  barber: string | null;
  day: string | null;
  time: string | null;
};

export type BookingAction =
  | { type: "service"; id: string }
  | { type: "barber"; id: string }
  | { type: "day"; id: string }
  | { type: "time"; value: string }
  | { type: "next" }
  | { type: "back" }
  | { type: "restart" };

export const initialBooking: BookingState = { step: 0, service: null, barber: null, day: null, time: null };

export function canAdvance(s: BookingState): boolean {
  if (s.step === 0) return s.service !== null;
  if (s.step === 1) return s.barber !== null;
  if (s.step === 2) return s.day !== null && s.time !== null;
  return false;
}

export function bookingReducer(s: BookingState, a: BookingAction): BookingState {
  switch (a.type) {
    case "service":
      return s.step === 0 ? { ...s, service: a.id } : s;
    case "barber":
      return s.step === 1 ? { ...s, barber: a.id } : s;
    case "day":
      return s.step === 2 ? { ...s, day: a.id, time: null } : s;
    case "time":
      return s.step === 2 && s.day ? { ...s, time: a.value } : s;
    case "next":
      return canAdvance(s) ? { ...s, step: (s.step + 1) as BookingState["step"] } : s;
    case "back":
      return s.step > 0 && s.step < 3 ? { ...s, step: (s.step - 1) as BookingState["step"] } : s;
    case "restart":
      return initialBooking;
  }
}

/** Protocolo fictício e estável para a confirmação da simulação. */
export function demoProtocol(s: BookingState): string {
  const src = `${s.service}|${s.barber}|${s.day}|${s.time}`;
  let h = 0;
  for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) >>> 0;
  return "PS-" + h.toString(36).toUpperCase().slice(0, 6).padStart(6, "0");
}
