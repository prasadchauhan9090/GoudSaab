import type { Config, Context } from "@netlify/functions";
import { db } from "../../db/index.js";
import { sellers } from "../../db/schema.js";
import { eq } from "drizzle-orm";

const REGISTRATION_PIN = "9542";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const pathname = url.pathname;

  // POST /api/seller/verify-pin
  if (req.method === "POST" && pathname.endsWith("/verify-pin")) {
    const body = await req.json().catch(() => ({}));
    if (String(body?.pin ?? "").trim() !== REGISTRATION_PIN) {
      return Response.json({ message: "Invalid registration PIN" }, { status: 403 });
    }
    return Response.json({ ok: true }, { status: 200 });
  }

  // POST /api/seller/register
  if (req.method === "POST" && pathname.endsWith("/register")) {
    const body = await req.json();
    const { name, phone, password, village, latitude, longitude, pin } = body;

    if (String(pin ?? "").trim() !== REGISTRATION_PIN) {
      return Response.json({ message: "Invalid registration PIN" }, { status: 403 });
    }

    const existing = await db.select().from(sellers).where(eq(sellers.phone, phone));
    if (existing.length > 0) {
      return Response.json({ message: "Phone number already registered" }, { status: 400 });
    }

    const [seller] = await db
      .insert(sellers)
      .values({ name, phone, password, village, latitude: latitude ?? null, longitude: longitude ?? null })
      .returning();

    const { password: _, ...safeSellerData } = seller;
    return Response.json(safeSellerData, { status: 200 });
  }

  // POST /api/seller/login
  if (req.method === "POST" && pathname.endsWith("/login")) {
    const body = await req.json();
    const { phone, password } = body;

    if (!phone || !password) {
      return Response.json({ message: "Phone and password are required" }, { status: 400 });
    }

    const [seller] = await db.select().from(sellers).where(eq(sellers.phone, phone));
    if (!seller || seller.password !== password) {
      return Response.json({ message: "Invalid credentials" }, { status: 401 });
    }

    const { password: _, ...safeSellerData } = seller;
    return Response.json(safeSellerData, { status: 200 });
  }

  // POST /api/seller/:id/rate
  if (req.method === "POST" && pathname.match(/\/api\/seller\/\d+\/rate$/)) {
    const id = parseInt(context.params.id);
    const body = await req.json();
    const { rating } = body;

    const [seller] = await db.select().from(sellers).where(eq(sellers.id, id));
    if (!seller) {
      return Response.json({ message: "Seller not found" }, { status: 400 });
    }

    const currentTotal = (seller.rating ?? 0) * (seller.ratingCount ?? 0);
    const newCount = (seller.ratingCount ?? 0) + 1;
    const newRating = Math.round(((currentTotal + rating) / newCount) * 10) / 10;

    const [updated] = await db
      .update(sellers)
      .set({ rating: newRating, ratingCount: newCount })
      .where(eq(sellers.id, id))
      .returning();

    const { password: _, ...safeSellerData } = updated;
    return Response.json(safeSellerData, { status: 200 });
  }

  // GET /api/seller/all
  if (req.method === "GET" && pathname.endsWith("/all")) {
    const allSellers = await db.select({
      id: sellers.id,
      name: sellers.name,
      phone: sellers.phone,
      village: sellers.village,
      latitude: sellers.latitude,
      longitude: sellers.longitude,
      rating: sellers.rating,
      ratingCount: sellers.ratingCount,
      createdAt: sellers.createdAt,
    }).from(sellers);
    return Response.json(allSellers, { status: 200 });
  }

  // GET /api/seller/profile/:id
  if (req.method === "GET" && pathname.match(/\/api\/seller\/profile\/\d+$/)) {
    const id = parseInt(context.params.id);
    const [seller] = await db.select({
      id: sellers.id,
      name: sellers.name,
      phone: sellers.phone,
      village: sellers.village,
      latitude: sellers.latitude,
      longitude: sellers.longitude,
      rating: sellers.rating,
      ratingCount: sellers.ratingCount,
      createdAt: sellers.createdAt,
    }).from(sellers).where(eq(sellers.id, id));

    if (!seller) {
      return new Response("Not found", { status: 404 });
    }
    return Response.json(seller, { status: 200 });
  }

  // PUT /api/seller/profile/:id  (requires current password)
  if (req.method === "PUT" && pathname.match(/\/api\/seller\/profile\/\d+$/)) {
    const id = parseInt(context.params.id);
    const body = await req.json().catch(() => ({}));
    const { name, phone, village, currentPassword, newPassword } = body ?? {};

    const [seller] = await db.select().from(sellers).where(eq(sellers.id, id));
    if (!seller) {
      return Response.json({ message: "Seller not found" }, { status: 404 });
    }
    if (!currentPassword || seller.password !== currentPassword) {
      return Response.json({ message: "Current password is incorrect" }, { status: 401 });
    }

    const updates: Record<string, string> = {};
    if (typeof name === "string") {
      if (!name.trim()) return Response.json({ message: "Name cannot be empty" }, { status: 400 });
      updates.name = name.trim();
    }
    if (typeof village === "string") {
      if (!village.trim()) return Response.json({ message: "Village cannot be empty" }, { status: 400 });
      updates.village = village.trim();
    }
    if (typeof phone === "string" && phone.trim() !== seller.phone) {
      const cleanPhone = phone.trim();
      if (!/^\+?[0-9]{10,13}$/.test(cleanPhone)) {
        return Response.json({ message: "Enter a valid phone number" }, { status: 400 });
      }
      const existing = await db.select({ id: sellers.id }).from(sellers).where(eq(sellers.phone, cleanPhone));
      if (existing.length > 0) {
        return Response.json({ message: "Phone number already registered" }, { status: 400 });
      }
      updates.phone = cleanPhone;
    }
    if (typeof newPassword === "string" && newPassword.length > 0) {
      if (newPassword.length < 4) {
        return Response.json({ message: "New password must be at least 4 characters" }, { status: 400 });
      }
      updates.password = newPassword;
    }

    if (Object.keys(updates).length === 0) {
      const { password: _, ...safe } = seller;
      return Response.json(safe, { status: 200 });
    }

    const [updated] = await db.update(sellers).set(updates).where(eq(sellers.id, id)).returning();
    const { password: _, ...safeSellerData } = updated;
    return Response.json(safeSellerData, { status: 200 });
  }

  return new Response("Not found", { status: 404 });
};

export const config: Config = {
  path: ["/api/seller/all", "/api/seller/register", "/api/seller/verify-pin", "/api/seller/login", "/api/seller/:id/rate", "/api/seller/profile/:id"],
};
