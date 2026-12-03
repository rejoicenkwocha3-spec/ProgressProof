"use client";
import { useTransition } from "react";
import { markNotificationsRead } from "@/app/app/actions";

export function MarkRead() {
  const [p, start] = useTransition();
  return <button disabled={p} onClick={() => start(async () => { await markNotificationsRead(); })} className="text-sm underline disabled:opacity-50">Mark all as read</button>;
}
