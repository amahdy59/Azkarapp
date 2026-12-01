import { ArrowNext, BarChart3, BookOpen, Check, MoonStar, Smartphone } from "../components/icons";

import type { AppLanguage } from "../types";
import { t } from "../i18n";
import { landingCopy } from "../i18n/landing";

export default function MarketingLanding({ language }: { language: AppLanguage }) {
  const copy = landingCopy(language);
  return (
    <div
      className="marketing-landing theme-midnight h-dvh overflow-y-auto bg-background text-foreground"
      lang={language}
    >
      <header className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-6">
        <a href="./" className="flex items-center gap-2 text-xl font-extrabold">
          <MoonStar className="text-primary" /> {t(language, "common.appName")}
        </a>
        <a
          href="./"
          className="hidden min-h-11 rounded-xl sm:inline-flex bg-primary px-5 py-3 font-semibold text-primary-foreground"
        >
          {copy.open}
        </a>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-micro font-bold uppercase tracking-[0.08em] text-primary">{copy.tagline}</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-tight tracking-[-0.01em] lg:text-6xl">{copy.title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">{copy.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="./"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground"
              >
                {copy.start} <ArrowNext size={18} />
              </a>
              <a
                href="#features"
                className="hidden min-h-11 items-center rounded-xl sm:inline-flex border border-border-control px-6 py-3 font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                {copy.explore}
              </a>
            </div>
            <ul className="mt-7 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {[copy.offline, copy.rtl, copy.themes, copy.private].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check size={16} className="text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-[430px] rounded-[var(--ds-radius-device)] border border-border bg-card p-5 shadow-overlay">
            <div className="rounded-3xl bg-background p-6">
              <p className="text-sm text-muted-foreground">{copy.morningGreeting}</p>
              <h2 className="mt-1 text-2xl font-bold">{copy.begin}</h2>
              {[copy.morning, copy.evening, copy.sleep].map((label, index) => (
                <div key={label} className="mt-4 rounded-2xl border border-border bg-card p-4">
                  <p className="font-semibold">{label}</p>
                  <div className="mt-3 h-2 rounded-full bg-muted">
                    <div className="h-2 rounded-full bg-primary" style={{ width: `${index * 35}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="features" className="border-y border-border bg-card py-16">
          <div className="mx-auto grid max-w-[1200px] gap-5 px-6 md:grid-cols-3">
            {[
              {
                Icon: Smartphone,
                title: copy.count,
                body: copy.countBody,
              },
              {
                Icon: BookOpen,
                title: copy.read,
                body: copy.readBody,
              },
              {
                Icon: BarChart3,
                title: copy.progress,
                body: copy.progressBody,
              },
            ].map(({ Icon, title, body }) => (
              <article key={title} className="rounded-2xl border border-border bg-background p-6">
                <Icon className="text-primary" />
                <h2 className="mt-4 text-xl font-bold">{title}</h2>
                <p className="mt-2 leading-7 text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="mx-auto max-w-[1200px] px-6 py-10 text-sm text-muted-foreground">
        {t(language, "common.appName")} — {copy.footer}
      </footer>
    </div>
  );
}
