import { createFileRoute } from "@tanstack/react-router";
import { ArhataApp } from "@/components/arhata/ArhataApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Arhata OS — Voice Reflection & Mindful Life OS" },
      { name: "description", content: "Speak or type your thoughts; Arhata sorts them into Finance, Learnings and Work cards with reminders and a daily briefing." },
      { property: "og:title", content: "Arhata OS — Voice Reflection & Mindful Life OS" },
      { property: "og:description", content: "Turn voice memos into organised cards across Finance, Learnings and Work Life." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <ArhataApp />;
}
