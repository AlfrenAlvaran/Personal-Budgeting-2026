import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { ZodError, type ZodType } from "zod";
import { connectDB } from "./db";
import { HttpError } from "./auth";

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });

export function fail(e: unknown) {
  if (e instanceof ZodError) {
    return NextResponse.json({ error: e.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ") }, { status: 400 });
  }
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  console.error(e);
  const msg = e instanceof Error ? e.message : "Unexpected error";
  return NextResponse.json({ error: msg }, { status: 500 });
}

export const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });
export const isValidId = (id: string) => mongoose.isValidObjectId(id);

/** Wrap a handler: connect DB, catch errors. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      await connectDB();
      return await fn(...args);
    } catch (e) {
      return fail(e);
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  return schema.parse(await req.json());
}
