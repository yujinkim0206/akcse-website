// Increments the article's view count at most once per 30 minutes per browser.
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import config from "@/app/config";

const supabase = createClient(config.supabaseUrl, config.supabaseKey);

const VIEW_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes

export default function ViewCounter({
  id,
  initialCount,
}: {
  id: string;
  initialCount: number;
}) {
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
  const key = `viewed_${id}`;
  const now = Date.now();
  const last = Number(localStorage.getItem(key));
  if (last && now - last < VIEW_COOLDOWN_MS) return; // Counted recently
  localStorage.setItem(key, String(now));

  supabase.rpc("increment_view", { article_id: id }).then(({ error }) => {
    if (!error) setCount((c) => c + 1); // Reflect the new view without refetching
  });
}, [id]);

  return <span>{count.toLocaleString()} views</span>;
}