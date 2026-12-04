import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdForm } from "@/components/AdForm";
import type { AdFormValues } from "@/components/AdForm";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/dashboard/create")({
  head: () => ({
    meta: [
      { title: "Post a New Ad — MEGA Marketplace Algeria" },
      {
        name: "description",
        content: "Publish a free listing in DZD across Algeria's 69 Wilayas.",
      },
      { property: "og:title", content: "Post a New Ad — MEGA Marketplace" },
      { property: "og:description", content: "Publish your listing on MEGA Marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreateAdPage,
});

function CreateAdPage(): React.JSX.Element {
  const { userId } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleCreate(values: AdFormValues): Promise<void> {
    if (userId === null) {
      toast.error("Please log in first");
      return;
    }
    const { data, error } = await supabase
      .from("ads")
      .insert({
        ...values,
        user_id: userId,
        status: "ACTIVE",
      })
      .select("id")
      .single();

    if (error !== null || data === null) {
      toast.error(error?.message ?? "Could not publish listing");
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["ads"] });
    await queryClient.invalidateQueries({ queryKey: ["my-ads"] });
    await queryClient.invalidateQueries({ queryKey: ["categories"] });
    toast.success("Listing published!");
    void navigate({ to: "/ads/$id", params: { id: data.id } });
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Post a New Ad</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add clear photos, set your price in DZD (DA), and choose your Wilaya & delivery options.
          </p>
        </div>
        <AdForm submitLabel="Publish Listing" onSubmit={handleCreate} />
      </div>
    </DashboardShell>
  );
}
