import { cookies } from "next/headers";
import { COOKIE, MAX_AGE, signToken, verifyToken } from "./session";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function setSession(userId: string) {
  (await cookies()).set(COOKIE, await signToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "true",
    path: "/",
    maxAge: MAX_AGE,
  });
}
export async function clearSession() {
  (await cookies()).delete(COOKIE);
}
/** Current user's id, or throws 401. */
export async function uid(): Promise<string> {
  const id = await verifyToken((await cookies()).get(COOKIE)?.value);
  if (!id) throw new HttpError(401, "Not signed in");
  return id;
}
