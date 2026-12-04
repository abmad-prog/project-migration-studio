import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const UNREAD_MESSAGES_KEY = "unread-messages";

/**
 * Counts messages addressed to the signed-in user that they have not opened yet.
 *
 * @returns The unread count.
 */
export function useUnreadMessages(): number {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const { data = 0 } = useQuery({
    queryKey: [UNREAD_MESSAGES_KEY, userId],
    queryFn: async () => {
      if (userId === null) {
        return 0;
      }
      const { count, error } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("recipient_id", userId)
        .eq("is_read", false);
      if (error !== null) {
        throw new Error(error.message);
      }
      return count ?? 0;
    },
    enabled: userId !== null,
  });

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    if (userId !== null) {
      const channel = supabase
        .channel(`unread-${userId}-${Math.random().toString(36).slice(2)}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "messages", filter: `recipient_id=eq.${userId}` },
          () => {
            void queryClient.invalidateQueries({ queryKey: [UNREAD_MESSAGES_KEY] });
          },
        )
        .subscribe();
      cleanup = () => {
        void supabase.removeChannel(channel);
      };
    }
    return cleanup;
  }, [queryClient, userId]);

  return userId === null ? 0 : data;
}
