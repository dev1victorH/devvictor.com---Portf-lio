import { useEffect, useId, useReducer, useRef, useState } from "react";
import { bookingReducer, canAdvance, demoProtocol, initialBooking } from "../lib/booking";
import { useLocale } from "../lib/i18n";
import { Phone } from "./Mockups";

export const XRAY_EVENT = "devvictor:xray";

/** Demo 100% no navegador do app de agendamento, com Modo Raio-X. */
export function BookingDemo() {
  const { t } = useLocale();
  const d = t.demo;
  const [s, dispatch] = useReducer(bookingReducer, initialBooking);
  const [xray, setXray] = useState(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const firstRender = useRef(true);

  useEffect(() => {
    const on = () => setXray(true);
    window.addEventListener(XRAY_EVENT, on);
    return () => window.removeEventListener(XRAY_EVENT, on);
  }, []);

  // Ao trocar de passo, leva o foco para o título do passo (leitor de tela acompanha)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    screenRef.current?.querySelector<HTMLElement>("[data-step-title]")?.focus();
  }, [s.step]);

  const service = d.services.find((x) => x.id === s.service);
  const barber = d.barbers.find((x) => x.id === s.barber);
  const day = d.days.find((x) => x.id === s.day);

  return (
    <div className="demo-wrap">
      <div className="demo-phone">
        <Phone xray={xray}>
          <div className="app" ref={screenRef} role="group" aria-label={d.label}>
            <div className="app-head">
              <span className="app-logo" aria-hidden="true">PS</span>
              <span>
                <b>Barbearia Paulo e Sonely</b>
                <small>{s.step < 3 ? `${s.step + 1}/4 · ${d.steps[s.step]}` : d.steps[3]}</small>
              </span>
            </div>
            <div className="app-steps" aria-hidden="true">
              {d.steps.map((st, i) => (
                <span key={st} className={i <= s.step ? "on" : ""} />
              ))}
            </div>

            {s.step === 0 && (
              <>
                <span className="app-label" id={`${id}-t0`} data-step-title tabIndex={-1}>{d.steps[0]}</span>
                <div className="app-options" role="radiogroup" aria-labelledby={`${id}-t0`}>
                  {d.services.map((o) => (
                    <button key={o.id} type="button" role="radio" aria-checked={s.service === o.id} className="app-opt" onClick={() => dispatch({ type: "service", id: o.id })}>
                      {o.name} <small>{o.minutes} min</small>
                    </button>
                  ))}
                </div>
              </>
            )}

            {s.step === 1 && (
              <>
                <span className="app-label" id={`${id}-t1`} data-step-title tabIndex={-1}>{d.steps[1]}</span>
                <div className="app-options" role="radiogroup" aria-labelledby={`${id}-t1`}>
                  {d.barbers.map((o) => (
                    <button key={o.id} type="button" role="radio" aria-checked={s.barber === o.id} className="app-opt" onClick={() => dispatch({ type: "barber", id: o.id })}>
                      {o.name} <small>{service?.name}</small>
                    </button>
                  ))}
                </div>
              </>
            )}

            {s.step === 2 && (
              <>
                <span className="app-label" id={`${id}-t2`} data-step-title tabIndex={-1}>{d.steps[2]}</span>
                <div className="app-days" role="radiogroup" aria-label={d.steps[2]}>
                  {d.days.map((o) => (
                    <button key={o.id} type="button" role="radio" aria-checked={s.day === o.id} className="app-opt" style={{ justifyContent: "center" }} onClick={() => dispatch({ type: "day", id: o.id })}>
                      {o.label}
                    </button>
                  ))}
                </div>
                {s.day && (
                  <div className="app-slots" role="radiogroup" aria-label={`${day?.label}`}>
                    {d.times.map((tm) => (
                      <button key={tm} type="button" role="radio" aria-checked={s.time === tm} className="app-slot" onClick={() => dispatch({ type: "time", value: tm })}>
                        {tm}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {s.step === 3 && (
              <div className="app-done">
                <span className="tick" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
                <b data-step-title tabIndex={-1}>{d.doneTitle}</b>
                <div className="app-summary">
                  <span><em>{d.steps[0]}</em>{service?.name}</span>
                  <span><em>{d.steps[1]}</em>{barber?.name}</span>
                  <span><em>{d.steps[2]}</em>{day?.label} · {s.time}</span>
                  <span><em>{d.protocol}</em><span className="mono">{demoProtocol(s)}</span></span>
                </div>
                <small style={{ color: "#75736e", fontSize: 10.5 }}>{d.doneText}</small>
              </div>
            )}

            <div className="app-foot">
              {s.step < 3 ? (
                <>
                  <button type="button" className="app-primary" disabled={!canAdvance(s)} onClick={() => dispatch({ type: "next" })}>
                    {s.step === 2 ? d.confirm : d.next}
                  </button>
                  {s.step > 0 && (
                    <button type="button" className="app-secondary" onClick={() => dispatch({ type: "back" })}>
                      ← {d.back}
                    </button>
                  )}
                </>
              ) : (
                <button type="button" className="app-primary" onClick={() => dispatch({ type: "restart" })}>
                  {d.restart}
                </button>
              )}
            </div>
          </div>
        </Phone>
      </div>

      <div className="demo-side">
        <button type="button" className="xray-toggle" aria-pressed={xray} aria-controls={`${id}-xray`} onClick={() => setXray((v) => !v)}>
          <i aria-hidden="true" />
          {xray ? d.xrayOn : d.xrayOff}
        </button>
        <p className="demo-notice">{d.notice}</p>
        {xray && (
          <div className="xray-panel" id={`${id}-xray`} aria-live="polite">
            <h4>
              {d.xrayTitle} · {d.steps[s.step]}
            </h4>
            <ol>
              {d.xray[s.step].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
