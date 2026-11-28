import { useRef, useState } from "react";

type Props = { value: string; label: string; copied: string; failed: string; targetId: string; className?: string };

export function CopyButton({ value, label, copied, failed, targetId, className = "btn btn-primary btn-sm" }: Props) {
  const [status, setStatus] = useState<"" | "ok" | "fail">("");
  const timer = useRef<number | undefined>(undefined);

  const selectTarget = () => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const onClick = async () => {
    window.clearTimeout(timer.current);
    try {
      if (!navigator.clipboard) throw new Error("no clipboard");
      await navigator.clipboard.writeText(value);
      setStatus("ok");
    } catch {
      selectTarget();
      setStatus("fail");
    }
    timer.current = window.setTimeout(() => setStatus(""), 4000);
  };

  return (
    <>
      <button type="button" className={className} onClick={onClick}>
        {status === "ok" ? copied : label}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "ok" ? copied : status === "fail" ? failed : ""}
      </span>
      {status === "fail" && <span className="copy-status" style={{ color: "var(--color-amber)", width: "100%" }}>{failed}</span>}
    </>
  );
}

/** Copia texto (usado pela paleta de comandos). */
export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}
