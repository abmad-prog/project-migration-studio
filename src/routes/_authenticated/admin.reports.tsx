import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminShell } from "@/components/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import type { ReportStatus } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/admin/reports")({
  head: () => ({
    meta: [
      { title: "Moderation Reports — MEGA Admin" },
      { name: "description", content: "Review and resolve user reports on MEGA Marketplace." },
      { property: "og:title", content: "Moderation Reports — MEGA Admin" },
      { property: "og:description", content: "Reports moderation queue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminReportsPage,
});

function AdminReportsPage(): React.JSX.Element {
  const queryClient = useQueryClient();

  const { data: reports = [] } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*, ads(title), profiles(name, email)")
        .order("created_at", { ascending: false });
      if (error !== null) {
        throw new Error(error.message);
      }
      return data ?? [];
    },
  });

  async function updateReport(id: string, status: ReportStatus): Promise<void> {
    const { error } = await supabase.from("reports").update({ status }).eq("id", id);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success(`Report marked ${status}`);
    await queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Moderation Reports ({reports.length})</h1>
        {reports.length === 0 ? (
          <div className="bg-card border border-border rounded-3xl p-10 text-center text-sm text-muted-foreground">
            No reports in the queue.
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="bg-card border border-border rounded-2xl p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary text-brand-pink text-xs font-bold">
                      {r.reason}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-muted text-xs font-semibold">{r.status}</span>
                  </div>
                  <p className="font-bold text-sm">{r.ads?.title ?? "Listing removed"}</p>
                  {r.description !== null && <p className="text-xs text-muted-foreground">{r.description}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void updateReport(r.id, "RESOLVED")}
                    className="px-3.5 py-2 rounded-xl bg-status-success text-primary-foreground text-xs font-semibold"
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateReport(r.id, "DISMISSED")}
                    className="px-3.5 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}