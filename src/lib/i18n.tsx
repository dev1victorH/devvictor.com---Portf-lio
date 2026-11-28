import { useLocation } from "react-router";
import { ui } from "../content";
import { localeFromPath } from "./routes";

export function useLocale() {
  const { pathname } = useLocation();
  const locale = localeFromPath(pathname);
  return { locale, t: ui[locale] };
}

/** Caminho de arquivo em /public respeitando a base (prévia usa caminhos relativos). */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\//, "");
}
