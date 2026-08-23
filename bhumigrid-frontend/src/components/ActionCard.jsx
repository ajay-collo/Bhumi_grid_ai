import { ArrowRight } from "lucide-react";

/**
 * Massive, colorful touch card for the dashboard grid. Each card uses a
 * distinct, saturated color family so a citizen who cannot read can
 * still tell the four options apart purely by color + icon shape —
 * this is a deliberate accessibility choice for low-literacy users,
 * not decoration.
 *
 * @param {{
 *   icon: React.ComponentType<{ className?: string }>,
 *   color: "field" | "saffron" | "sky2" | "plum",
 *   title: string,
 *   subLabel: string,
 *   description: string,
 *   onClick: () => void,
 * }} props
 */
export default function ActionCard({ icon: Icon, color, title, subLabel, description, onClick }) {
  const styles = {
    field: {
      bg: "bg-field-50",
      border: "border-field-600/20 hover:border-field-600",
      iconBg: "bg-field-600 text-white",
      arrow: "text-field-700",
    },
    saffron: {
      bg: "bg-saffron-50",
      border: "border-saffron-600/20 hover:border-saffron-600",
      iconBg: "bg-saffron-600 text-white",
      arrow: "text-saffron-700",
    },
    sky2: {
      bg: "bg-sky2-100/60",
      border: "border-sky2-600/20 hover:border-sky2-600",
      iconBg: "bg-sky2-600 text-white",
      arrow: "text-sky2-600",
    },
    plum: {
      bg: "bg-plum-100/60",
      border: "border-plum-600/20 hover:border-plum-600",
      iconBg: "bg-plum-600 text-white",
      arrow: "text-plum-600",
    },
  }[color];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex min-h-[260px] flex-col items-center rounded-3xl border-4 ${styles.border} ${styles.bg} p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg sm:p-8`}
    >
      <span className={`flex h-20 w-20 items-center justify-center rounded-full ${styles.iconBg} shadow-md sm:h-24 sm:w-24`}>
        <Icon className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden="true" />
      </span>
      <h3 className="mt-5 font-display text-2xl font-extrabold text-ink-900 lang-devanagari sm:text-[1.7rem]">
        {title}
      </h3>
      <p className="mt-0.5 text-sm font-medium text-ink-500">{subLabel}</p>
      <p className="mt-3 flex-1 text-base leading-relaxed text-ink-700 lang-devanagari">
        {description}
      </p>
      <span className={`mt-4 inline-flex items-center gap-1.5 text-base font-bold ${styles.arrow}`}>
        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </button>
  );
}
