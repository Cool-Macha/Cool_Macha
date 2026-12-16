/**
 * Creates tables (runs migrations in ./drizzle) and loads demo products + the admin account.
 *   npm run db:setup          -> migrate + seed if empty
 *   npm run db:setup -- --reset  (or npm run db:reset) -> wipe local PGlite data first (local only)
 */
import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { count, eq } from "drizzle-orm";
import { getDb, schema } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth-hash";
import { ADULT_SIZES } from "../src/lib/sizes";

async function main() {
  const root = path.resolve(__dirname, "..");
  for (const f of [".env.local", ".env"]) {
    const p = path.join(root, f);
    if (existsSync(p)) process.loadEnvFile(p);
  }
  if (process.argv.includes("--reset")) {
    if (process.env.DATABASE_URL) throw new Error("--reset only works on the local database");
    rmSync(path.join(root, ".data"), { recursive: true, force: true });
    console.log("Local database wiped.");
  }

  const db = await getDb();
  const migrationsFolder = path.join(root, "drizzle");
  if (process.env.DATABASE_URL) {
    const { migrate } = await import("drizzle-orm/neon-http/migrator");
    await migrate(db as never, { migrationsFolder });
  } else {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(db as never, { migrationsFolder });
  }
  console.log("Tables ready.");

  const [{ n }] = await db.select({ n: count() }).from(schema.products);
  if (n === 0) await seed(root);
  else console.log(`Products already loaded (${n}).`);

  const email = (process.env.ADMIN_EMAIL || "admin@coolmacha.my").toLowerCase();
  const [existing] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!existing) {
    await db.insert(schema.users).values({
      email,
      name: "Store Admin",
      role: "admin",
      passwordHash: await hashPassword(process.env.ADMIN_PASSWORD || "ChangeMe123!"),
    });
    console.log(`Admin created: ${email}`);
  }
  console.log("Done.");
  process.exit(0);
}

async function seed(root: string) {
  const db = await getDb();
  const cat = JSON.parse(readFileSync(path.join(root, "data", "catalog.json"), "utf8"));
  const catRows = await db
    .insert(schema.categories)
    .values(cat.categories.map((c: any, i: number) => ({ slug: c.slug, name: c.name, kind: c.kind, sort: i })))
    .returning();
  const colRows = await db
    .insert(schema.collections)
    .values(cat.collections.map((c: any, i: number) => ({ ...c, sort: i })))
    .returning();

  const reviewers = ["Kavin", "Priya", "Arun", "Nisha", "Hafiz", "Mei Ling", "Suresh", "Divya", "Jason", "Aishah"];
  const comments = [
    "Print quality is solid, still sharp after many washes.",
    "Fabric is thick and soft. Fits true to size.",
    "Got so many compliments at the cinema!",
    "Fast delivery to Penang, packaging was neat.",
    "Love the design, ordering another colour.",
    "Oversized fit is perfect, very comfortable.",
  ];

  let i = 0;
  for (const p of cat.products) {
    i++;
    const c = catRows.find((x) => x.slug === p.category)!;
    const [row] = await db
      .insert(schema.products)
      .values({
        slug: p.slug,
        name: p.name,
        description: describe(p, c.name),
        categoryId: c.id,
        price: p.price * 100,
        compareAtPrice: p.compareAt ? p.compareAt * 100 : null,
        colorName: p.color[0],
        colorHex: p.color[1],
        gender: p.gender,
        images: [`/products/${p.slug}-1.webp`, `/products/${p.slug}-2.webp`],
        tags: [p.lines.join(" "), c.name, ...p.collections].join(", ").toLowerCase(),
        isTrending: p.trending,
        isBestseller: p.bestseller,
        createdAt: new Date(Date.now() - (cat.products.length - i) * 86400000),
      })
      .returning();
    const sizes: string[] = p.sizes ?? ADULT_SIZES;
    await db.insert(schema.variants).values(
      sizes.map((s, k) => ({ productId: row.id, size: s, sort: k, stock: (i + k) % 9 === 0 ? 0 : 10 + ((i * 7 + k * 3) % 25) })),
    );
    const colIds = colRows.filter((x) => p.collections.includes(x.slug)).map((x) => x.id);
    if (colIds.length) await db.insert(schema.productCollections).values(colIds.map((id) => ({ productId: row.id, collectionId: id })));
    const nRev = i % 4;
    if (nRev) {
      await db.insert(schema.reviews).values(
        Array.from({ length: nRev }, (_, k) => ({
          productId: row.id,
          name: reviewers[(i + k) % reviewers.length],
          rating: 5 - ((i + k) % 3 === 0 ? 1 : 0),
          body: comments[(i + k) % comments.length],
        })),
      );
    }
  }
  await db.insert(schema.coupons).values([
    { code: "MACHA10", kind: "percent", value: 10, minSubtotal: 0 },
    { code: "MASS20", kind: "fixed", value: 2000, minSubtotal: 15000 },
  ]);
  console.log(`Loaded ${cat.products.length} demo products.`);
}

function describe(p: any, catName: string) {
  const line = p.lines.join(" ");
  if (p.category === "posters") return `"${line}" art print on 250gsm matte paper. Ships rolled in a sturdy tube. Frame not included.`;
  if (p.category === "tote-bags") return `Heavy 12oz canvas tote with the "${line}" print. Fits a laptop, groceries and your movie snacks.`;
  return `The "${line}" ${catName.toLowerCase().replace(/s$/, "")} in ${p.color[0].toLowerCase()}. 100% combed cotton, 180–220 GSM, bio-washed for a soft feel, with a crack-resistant screen print made to last wash after wash.\n\nDesigned in Kuala Lumpur for every mass moment.`;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
