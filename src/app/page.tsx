import { redirect } from "next/navigation";
import { PUBLIC_ROUTES } from "@/lib/routes";

export default function HomePage() {
  redirect(PUBLIC_ROUTES.LOGIN);
}
