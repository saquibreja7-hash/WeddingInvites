"use client";

import * as React from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type UserState = {
  user: User | null;
  isLoading: boolean;
};

export function useUser() {
  const [state, setState] = React.useState<UserState>({
    user: null,
    isLoading: true,
  });

  React.useEffect(() => {
    let isMounted = true;
    const supabase = createSupabaseBrowserClient();

    supabase.auth.getUser().then(({ data }) => {
      if (isMounted) {
        setState({ user: data.user, isLoading: false });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ user: session?.user ?? null, isLoading: false });
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}
