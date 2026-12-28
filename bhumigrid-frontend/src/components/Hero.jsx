/**
 * Simple welcome message shown above the action card grid. Kept short
 * and plain — the visual hierarchy should draw the eye to the mic
 * button and the big cards, not to hero copy.
 *
 * @param {{ t: Record<string, string> }} props
 */
export default function Hero({ t }) {
  return (
    <section className="text-center animate-fadeUp">
      <h1 className="font-display text-3xl font-extrabold leading-tight text-ink-900 sm:text-4xl lang-devanagari">
        {t.heroTitle}
      </h1>
      <p className="mt-2 text-lg text-ink-500 lang-devanagari">{t.heroSubtitle}</p>
    </section>
  );
}
