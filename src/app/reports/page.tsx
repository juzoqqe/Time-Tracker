import { AppShell } from "@/components/app-shell";
import { ReportsView } from "@/components/reports-view";

export default function ReportsPage() {
  return (
    <AppShell
      title="Reports"
      description="Period reports with CSV export from real database data."
    >
      <ReportsView />
    </AppShell>
  );
}
