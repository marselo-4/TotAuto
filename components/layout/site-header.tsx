"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { Logo } from "@/components/layout/logo";
import { whatsappLink } from "@/lib/site";

// Orden por prioridad de negocio: primero lo que vende (stock, importación, compra), luego el local.
const NAV = [
  { href: "/stock", key: "stock", wide: false },
  { href: "/importacion", key: "import", wide: false },
  { href: "/vende-tu-coche", key: "sell", wide: false },
  { href: "/showroom", key: "showroom", wide: true },
  { href: "/nosotros", key: "about", wide: true },
  { href: "/contacto", key: "contact", wide: false },
] as const;

const LOCALE_NAME: Record<string, string> = { es: "Español", ca: "Català" };

export function SiteHeader() {
  const t = useTranslations("nav");
  const common = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  // Menú abierto: la página de fondo no se desplaza y Escape lo cierra
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    // Mientras el menú está abierto, el contenido de detrás no es alcanzable con el teclado
    const behind = [document.getElementById("contenido"), document.querySelector("body > footer, footer")];
    behind.forEach((el) => el?.setAttribute("inert", ""));
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuBtn.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      behind.forEach((el) => el?.removeAttribute("inert"));
    };
  }, [open, lenis]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/70 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center" aria-label={t("home")} onClick={() => setOpen(false)}>
          <Logo height={18} priority />
        </Link>

        <nav className="hidden items-center gap-5 whitespace-nowrap text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-fg-muted lg:flex 2xl:gap-7" aria-label={t("mainNav")}>
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                // En portátiles (lg) solo caben las secciones que venden; el resto aparece desde xl
                className={`transition-colors hover:text-fg ${active ? "text-fg" : ""} ${item.wide ? "hidden xl:inline" : ""}`}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <nav className="hidden items-center gap-1 text-xs uppercase tracking-widest text-fg-faint sm:flex" aria-label={t("language")}>
            {routing.locales.map((l, i) => (
              <span key={l} className="flex items-center gap-1">
                {i > 0 && <span aria-hidden>/</span>}
                <Link
                  href={pathname}
                  locale={l}
                  lang={l}
                  hrefLang={l}
                  aria-label={LOCALE_NAME[l]}
                  className={`inline-flex min-h-11 items-center px-1 ${l === locale ? "text-fg" : "hover:text-fg"}`}
                  aria-current={l === locale ? "true" : undefined}
                >
                  {l}
                </Link>
              </span>
            ))}
          </nav>
          <Link
            href="/contacto#cita"
            className="hidden rounded-sm border border-accent px-4 py-2 btn-label text-accent transition-colors hover:bg-accent hover:text-accent-ink md:inline-flex"
          >
            {t("cta")}
          </Link>
          <button
            ref={menuBtn}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t("close") : t("menu")}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute inset-x-0 top-0 h-px bg-fg transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} />
              <span className={`absolute inset-x-0 bottom-0 h-px bg-fg transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {/* Siempre en el DOM (oculto) para que aria-controls del botón apunte a algo que existe */}
      <nav
          id="mobile-nav"
          hidden={!open}
          data-lenis-prevent
          className="container-x h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain border-t border-line bg-bg pb-8 pt-4 lg:hidden"
          aria-label={t("mainNav")}
        >
          <ul className="flex flex-col gap-1">
            {NAV.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="block py-2.5 display text-[1.75rem] sm:py-3 sm:text-3xl"
                  onClick={() => setOpen(false)}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href="/stock" className="btn btn-primary" onClick={() => setOpen(false)}>
              {t("ctaStock")}
            </Link>
            <a
              href={whatsappLink(common("whatsappMessage"))}
              target="_blank"
              rel="noopener"
              className="btn btn-secondary"
            >
              {t("whatsapp")}
            </a>
          </div>
          <div className="mt-5 flex items-center gap-3 text-xs uppercase tracking-widest text-fg-faint">
            {routing.locales.map((l) => (
              <Link key={l} href={pathname} locale={l} className={l === locale ? "text-fg" : ""} onClick={() => setOpen(false)}>
                {l}
              </Link>
            ))}
          </div>
        </nav>
    </header>
  );
}
