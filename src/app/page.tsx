import { AppShell } from "@/components/app-shell";
import { TrackerWidget } from "@/components/tracker-widget";

export default function Home() {
  return (
    <AppShell
      title="Tracker"
      description="MVP of the time tracker with active timer and today's entries."
    >
      <TrackerWidget />
    </AppShell>
  );
}
