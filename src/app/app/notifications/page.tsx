import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/app/ui";
import { MarkRead } from "@/components/app/MarkRead";

export const metadata: Metadata = { title: "Notifications" };

export default async function Notifications() {
  const supabase = await createClient();
  const { data } = await supabase.from("pp_notifications").select("id,title,body,href,read,created_at").order("created_at", { ascending: false }).limit(50);
  const unread = (data ?? []).filter((n) => !n.read).length;
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between"><h1 className="h-lg">Notifications</h1>{unread > 0 && <MarkRead />}</div>
      <Card>{(data ?? []).length === 0 ? <p className="text-charcoal">You're all caught up. We'll notify you when analyses finish or your plan changes.</p> : (
        <ul className="divide-y divide-line">{data!.map((n) => <li key={n.id} className="py-4"><Link href={n.href || "#"} className="block hover:opacity-80"><p className={n.read ? "" : "font-medium"}>{!n.read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-indigo" aria-label="Unread" />}{n.title}</p>{n.body && <p className="text-sm text-charcoal">{n.body}</p>}<p className="mt-1 text-xs text-grey">{new Date(n.created_at).toLocaleString()}</p></Link></li>)}</ul>
      )}</Card>
    </div>
  );
}
