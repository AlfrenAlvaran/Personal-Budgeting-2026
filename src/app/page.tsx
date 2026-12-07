import { cookies } from "next/headers";
import Dashboard from "@/components/Dashboard";
import Landing from "@/components/Landing";
import { COOKIE, verifyToken } from "@/lib/session";

export default async function Home() {
  const signedIn = !!(await verifyToken((await cookies()).get(COOKIE)?.value));
  return signedIn ? <Dashboard /> : <Landing />;
}
