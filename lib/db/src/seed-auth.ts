import { db, usersTable } from "./index";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function seedAuthUsers() {
  const SALT_ROUNDS = 12;

  const users = [
    {
      email: "admin@tradeo.io",
      displayName: "Admin",
      password: "Admin1234!",
      role: "admin" as const,
    },
    {
      email: "alex@tradeo.io",
      displayName: "Alex Morgan",
      password: "Alex1234!",
      role: "user" as const,
    },
  ];

  for (const u of users) {
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, u.email));
    if (existing.length > 0) {
      console.log(`[seed] ${u.email} already exists — skipping.`);
      continue;
    }
    const passwordHash = await bcrypt.hash(u.password, SALT_ROUNDS);
    await db.insert(usersTable).values({
      email: u.email,
      displayName: u.displayName,
      passwordHash,
      role: u.role,
    });
    console.log(`[seed] Created ${u.role}: ${u.email} (password: ${u.password})`);
  }

  console.log("[seed] Done.");
  process.exit(0);
}

seedAuthUsers().catch((err) => {
  console.error("[seed] Error:", err);
  process.exit(1);
});
