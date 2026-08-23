import { ScrollText, ScanLine, Bot, CircleHelp } from "lucide-react";
import VoiceButton from "./VoiceButton";
import Hero from "./Hero";
import ActionCard from "./ActionCard";

/**
 * Main dashboard: voice-first mic button, welcome message, and the four
 * required big touch cards (7/12 & 8A, Document Scanner, AI Assistant,
 * Help & Inquiry) — exactly the module set and order specified in the
 * brief.
 *
 * @param {{
 *   t: Record<string, string>,
 *   isListening: boolean,
 *   onMicClick: () => void,
 *   onOpenQuery: () => void,
 *   onOpenOcr: () => void,
 *   onOpenChat: () => void,
 *   onOpenHelp: () => void,
 * }} props
 */
export default function Dashboard({
  t,
  isListening,
  onMicClick,
  onOpenQuery,
  onOpenOcr,
  onOpenChat,
  onOpenHelp,
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <VoiceButton t={t} isListening={isListening} onClick={onMicClick} />

      <div className="mt-6">
        <Hero t={t} />
      </div>

      <section
        className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2"
        aria-label="सेवा / Services"
      >
        <ActionCard
          icon={ScrollText}
          color="field"
          title={t.card7_12Title}
          subLabel={t.card7_12Sub}
          description={t.card7_12Desc}
          onClick={onOpenQuery}
        />
        <ActionCard
          icon={ScanLine}
          color="saffron"
          title={t.cardOcrTitle}
          subLabel={t.cardOcrSub}
          description={t.cardOcrDesc}
          onClick={onOpenOcr}
        />
        <ActionCard
          icon={Bot}
          color="sky2"
          title={t.cardAiTitle}
          subLabel={t.cardAiSub}
          description={t.cardAiDesc}
          onClick={onOpenChat}
        />
        <ActionCard
          icon={CircleHelp}
          color="plum"
          title={t.cardHelpTitle}
          subLabel={t.cardHelpSub}
          description={t.cardHelpDesc}
          onClick={onOpenHelp}
        />
      </section>
    </main>
  );
}
