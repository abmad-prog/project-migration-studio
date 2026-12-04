import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const rawPath = url.searchParams.get("path");
        if (
          rawPath === null ||
          rawPath.trim() === "" ||
          rawPath.includes("..") ||
          rawPath.startsWith("/")
        ) {
          return new Response("Invalid path", { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from("marketplace-media")
          .download(rawPath);
        if (error !== null || data === null) {
          return new Response("Not found", { status: 404 });
        }

        const contentType = data.type === "" ? "application/octet-stream" : data.type;
        return new Response(data, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
