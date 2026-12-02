import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(ellipse_70%_100%_at_82%_0%,color-mix(in_srgb,var(--color-accent)_11%,transparent),transparent_70%)]"
      />
      <div className="container-x flex min-h-svh flex-col items-start justify-center py-28">
        {/* El 404 en grande y solo contorno, como las plazas por confirmar del lineup */}
        <p className="display tnum text-[clamp(6rem,30vw,22rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1px_var(--color-line-strong)]">404</p>
        <h1 className="display mt-6 text-[clamp(2.125rem,5.6vw,5.25rem)] md:mt-8">{t("title")}</h1>
        <p className="mt-6 max-w-md text-lg text-fg-muted">{t("text")}</p>
        <div className="mt-8 grid w-full gap-3 border-t border-line-strong pt-8 sm:flex sm:flex-wrap">
          <Link href="/" className="btn btn-primary">{t("home")}</Link>
          <Link href="/stock" className="btn btn-secondary">{t("stock")}</Link>
        </div>
      </div>
    </section>
  );
}
