import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdForm } from "@/components/AdForm";
import type { AdFormValues } from "@/components/AdForm";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard/ads_/$id/edit")({
  head: () => ({
    meta: [
      { title: "Edit Listing — MEGA Marketplace" },
      { name: "description", content: "Update your MEGA Marketplace listing details." },
      { property: "og:title", content: "Edit Listing — MEGA Marketplace" },
      { property: "og:description", content: "Edit your listing on MEGA Marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EditAdPage,
});

function EditAdPage(): React.JSX.Element {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: ad, isLoading } = useQuery({
    queryKey: ["edit-ad", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("ads").select("*").eq("id", id).maybeSingle();
      if (error !== null) {
        throw new Error(error.message);
      }
      return data ?? null;
    },
  });

  async function handleUpdate(values: AdFormValues): Promise<void> {
    const { error } = await supabase
      .from("ads")
      .update({
        ...values,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error !== null) {
      toast.error(error.message);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["ads"] });
    await queryClient.invalidateQueries({ queryKey: ["my-ads"] });
    await queryClient.invalidateQueries({ queryKey: ["ad", id] });
    toast.success("Listing updated!");
    void navigate({ to: "/ads/$id", params: { id } });
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Edit Listing</h1>
        {isLoading ? (
          <div className="h-96 rounded-3xl bg-muted animate-pulse" />
        ) : ad === null || ad === undefined ? (
          <div className="bg-card border border-border rounded-3xl p-8 text-center">
            Listing not found.
          </div>
        ) : (
          <AdForm initial={ad} submitLabel="Save Changes" onSubmit={handleUpdate} />
        )}
      </div>
    </DashboardShell>
  );
}
