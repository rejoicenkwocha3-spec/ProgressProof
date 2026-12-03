import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Reset-password".replace("-", " ") };
export default function Page() { return <AuthForm mode="reset" />; }
