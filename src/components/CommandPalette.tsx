import { Command } from "cmdk";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { projects } from "../content";
import { buildCommands, isEasterEgg, type CommandCtx } from "../lib/commands";
import { asset, useLocale } from "../lib/i18n";
import { useMotion } from "../lib/motion";
import { alternatePath, casePath, homePath } from "../lib/routes";
import { scrollToId } from "../lib/scroll";
import { XRAY_EVENT } from "./BookingDemo";
import { copyText } from "./CopyButton";

export function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const { locale, t } = useLocale();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { reduced, toggle } = useMotion();
  const [search, setSearch] = useState("");
  const [foot, setFoot] = useState<{ text: string; egg: boolean } | null>(null);

  useEffect(() => {
    if (!open) {
      setSearch("");
      setFoot(null);
    }
  }, [open]);

  const ctx: CommandCtx = useMemo(() => {
    const home = homePath[locale];
    const onHome = pathname === home;
    const goSection = (id: string) => {
      setOpen(false);
      if (onHome) setTimeout(() => scrollToId(id, reduced), 60);
      else navigate(home, { state: { scrollTo: id } });
    };
    return {
      goSection,
      openProject: (id: string) => {
        setOpen(false);
        navigate(casePath(locale, id));
      },
      copyEmail: async () => {
        const ok = await copyText(t.contact.email);
        setFoot({ text: ok ? t.contact.copied : t.contact.email, egg: false });
      },
      downloadResume: () => {
        setOpen(false);
        const a = document.createElement("a");
        a.href = asset(t.contact.resumeHref);
        a.download = "";
        a.click();
      },
      switchLang: () => {
        setOpen(false);
        navigate(alternatePath(pathname));
      },
      toggleMotion: () => {
        toggle();
        setOpen(false);
      },
      xray: () => {
        goSection("projetos");
        setTimeout(() => window.dispatchEvent(new Event(XRAY_EVENT)), 200);
      },
      egg: () => setFoot({ text: t.palette.egg, egg: true }),
    };
  }, [locale, pathname, reduced, navigate, setOpen, t, toggle]);

  const commands = useMemo(() => buildCommands(t, projects.map((p) => ({ id: p.id, title: `${p.title[locale]} · ${p.client}` })), ctx), [t, locale, ctx]);
  const egg = isEasterEgg(search);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label={t.nav.palette}
      overlayClassName="cmdk-overlay"
      contentClassName="cmdk-dialog"
      shouldFilter={!egg}
    >
      <Command.Input value={search} onValueChange={setSearch} placeholder={t.palette.placeholder} />
      <Command.List>
        <Command.Empty>{t.palette.empty}</Command.Empty>
        {egg ? (
          <Command.Group heading="✳">
            <Command.Item value="egg" onSelect={ctx.egg}>
              {search.trim()} <small>↵</small>
            </Command.Item>
          </Command.Group>
        ) : (
          (["go", "actions"] as const).map((g) => (
            <Command.Group key={g} heading={t.palette.groups[g]}>
              {commands
                .filter((c) => c.group === g)
                .map((c) => (
                  <Command.Item key={c.id} value={c.label} keywords={c.keywords} onSelect={c.run}>
                    {c.label}
                    {c.hint && <small>{c.hint}</small>}
                  </Command.Item>
                ))}
            </Command.Group>
          ))
        )}
      </Command.List>
      <div className={`cmdk-foot ${foot?.egg ? "egg" : ""}`} aria-live="polite">
        {foot?.text ?? "↑↓ · ↵ · Esc"}
      </div>
    </Command.Dialog>
  );
}
