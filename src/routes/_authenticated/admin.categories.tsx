import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { fetchCategories } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  head: () => ({
    meta: [
      { title: "Manage Categories — MEGA Admin" },
      {
        name: "description",
        content: "Create or remove localized EN/FR/AR marketplace categories.",
      },
      { property: "og:title", content: "Manage Categories — MEGA Admin" },
      { property: "og:description", content: "Category administration on MEGA Marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminCategoriesPage,
});

function AdminCategoriesPage(): React.JSX.Element {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [nameFr, setNameFr] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [slug, setSlug] = useState("");

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  async function handleAdd(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const cleanSlug =
      slug.trim() === ""
        ? name
            .trim()
            .toLowerCase()
            .replaceAll(/[^a-z0-9]+/gu, "-")
        : slug.trim();
    const { error } = await supabase.from("categories").insert({
      name: name.trim(),
      name_fr: nameFr.trim() === "" ? name.trim() : nameFr.trim(),
      name_ar: nameAr.trim() === "" ? name.trim() : nameAr.trim(),
      slug: cleanSlug,
      icon: "Tag",
      sort_order: categories.length + 1,
    });
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    setName("");
    setNameFr("");
    setNameAr("");
    setSlug("");
    toast.success("Category added");
    await queryClient.invalidateQueries({ queryKey: ["categories"] });
  }

  async function handleDelete(id: string): Promise<void> {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error !== null) {
      toast.error(error.message);
      return;
    }
    toast.success("Category removed");
    await queryClient.invalidateQueries({ queryKey: ["categories"] });
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Categories</h1>

        <form
          onSubmit={(e) => void handleAdd(e)}
          className="bg-card border border-border rounded-3xl p-5 shadow-card grid grid-cols-1 sm:grid-cols-5 gap-3"
        >
          <input
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            placeholder="English name"
            className="h-10 px-3 rounded-xl bg-muted border border-border text-sm"
          />
          <input
            required
            value={nameFr}
            onChange={(e) => {
              setNameFr(e.target.value);
            }}
            placeholder="French name"
            className="h-10 px-3 rounded-xl bg-muted border border-border text-sm"
          />
          <input
            required
            value={nameAr}
            onChange={(e) => {
              setNameAr(e.target.value);
            }}
            placeholder="Arabic name"
            className="h-10 px-3 rounded-xl bg-muted border border-border text-sm"
          />
          <input
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
            }}
            placeholder="slug (optional)"
            className="h-10 px-3 rounded-xl bg-muted border border-border text-sm"
          />
          <button
            type="submit"
            className="h-10 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-semibold"
          >
            Add Category
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-card border border-border rounded-2xl p-4 shadow-card flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm">{cat.name}</p>
                <p className="text-xs text-muted-foreground">
                  {cat.name_fr} · {cat.name_ar}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(cat.id)}
                aria-label="Delete category"
                className="p-2 rounded-xl border border-border text-status-error hover:bg-muted"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
