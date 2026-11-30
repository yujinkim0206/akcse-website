// Increments the article's view count at most once per day per browser.
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import config from "@/app/config";

const supabase = createClient(config.supabaseUrl, config.supabaseKey);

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
  const today = new Date().toDateString();
  if (localStorage.getItem(key) === today) return; // Already counted today
  localStorage.setItem(key, today);

  supabase.rpc("increment_view", { article_id: id }).then(({ error }) => {
    if (!error) setCount((c) => c + 1); // Reflect the new view without refetching
  });
}, [id]);

  return <span>{count.toLocaleString()} views</span>;
}