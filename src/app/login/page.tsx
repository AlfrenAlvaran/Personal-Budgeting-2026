import AuthForm from "@/components/AuthForm";
import { GOOGLE_ERRORS } from "@/lib/google";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const err = typeof sp.error === "string" ? GOOGLE_ERRORS[sp.error] : undefined;
  return <AuthForm mode="login" initialError={err} notice={sp.reset ? "Password updated. Sign in with your new password." : undefined} />;
}
