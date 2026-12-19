import { scryptSync } from "node:crypto";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL must be set to seed the database.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

const services = [
  {
    slug: "architectural-interior-painting",
    title: "Architectural & Interior Painting",
    summary: "Careful painting for homes, studios, and commercial spaces.",
    details: "From color planning to the final coat, every surface is finished with care.",
    features: ["Interior and exterior painting", "Color consultation", "Premium durable finishes"],
  },
  {
    slug: "bespoke-murals",
    title: "Bespoke Murals",
    summary: "Hand painted murals designed around your space and story.",
    details: "Original mural concepts are developed with you and painted on site.",
    features: ["Custom concepts", "Residential and commercial walls", "On-site painting"],
  },
  {
    slug: "gold-leaf-textured-finishes",
    title: "Gold Leaf & Textured Finishes",
    summary: "Distinctive metallic and tactile details for feature surfaces.",
    details: "Traditional gilding and layered finishes bring depth and warmth to interiors.",
    features: ["Gold leaf application", "Decorative textures", "Feature walls and details"],
  },
  {
    slug: "surface-prep-restoration",
    title: "Surface Prep & Restoration",
    summary: "Thoughtful preparation and restoration for lasting results.",
    details: "We repair, prepare, and refresh surfaces while preserving their character.",
    features: ["Surface repair", "Paint removal and preparation", "Careful restoration"],
  },
  {
    slug: "decorative-finishes",
    title: "Decorative Finishes",
    summary: "Custom finishes that add character to walls and architectural details.",
    details: "Explore layered color, hand finished details, and tailored decorative treatments.",
    features: ["Color washes", "Specialist finishes", "Bespoke detailing"],
  },
];

const artworks = [
  { slug: "morning-gold", title: "Morning Gold", category: "Abstract", medium: "Acrylic on canvas", dimensions: "80 × 100 cm", year: 2024, featured: true },
  { slug: "quiet-horizon", title: "Quiet Horizon", category: "Landscape", medium: "Oil on canvas", dimensions: "70 × 90 cm", year: 2023, featured: true },
  { slug: "woven-light", title: "Woven Light", category: "Abstract", medium: "Mixed media", dimensions: "60 × 80 cm", year: 2024, featured: true },
  { slug: "garden-after-rain", title: "Garden After Rain", category: "Landscape", medium: "Acrylic on canvas", dimensions: "50 × 70 cm", year: 2022, featured: false },
  { slug: "soft-geometry", title: "Soft Geometry", category: "Abstract", medium: "Acrylic on board", dimensions: "40 × 50 cm", year: 2024, featured: true },
  { slug: "earth-song", title: "Earth Song", category: "Still Life", medium: "Oil on canvas", dimensions: "60 × 60 cm", year: 2021, featured: false },
  { slug: "golden-hour-study", title: "Golden Hour Study", category: "Study", medium: "Watercolor on paper", dimensions: "30 × 40 cm", year: 2023, featured: false },
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@goldenartpainting.com";
  // In production, set ADMIN_PASSWORD_HASH to a hash created by the deployment's auth tooling.
  // The local fallback is scrypt-hashed and is only a development placeholder.
  const passwordHash = process.env.ADMIN_PASSWORD_HASH ?? scryptSync(
    process.env.ADMIN_SEED_PASSWORD ?? "development-only-change-this-password",
    `golden-art-painting:${adminEmail}`,
    64,
  ).toString("hex");
  const artistEmail = process.env.ARTIST_EMAIL ?? "artist@goldenartpainting.com";
  const buyerEmail = process.env.BUYER_EMAIL ?? "buyer@goldenartpainting.com";
  const seedPassword = process.env.DEMO_SEED_PASSWORD ?? "development-only-change-this-password";
  const demoHash = (email: string) => scryptSync(seedPassword, `golden-art-painting:${email}`, 64).toString("hex");

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Golden Art Admin", role: "ADMIN", passwordHash },
    create: { email: adminEmail, name: "Golden Art Admin", role: "ADMIN", passwordHash },
  });
  const artist = await prisma.user.upsert({ where: { email: artistEmail }, update: { name: "Golden Art Artist", role: "ARTIST", passwordHash: demoHash(artistEmail) }, create: { email: artistEmail, name: "Golden Art Artist", role: "ARTIST", passwordHash: demoHash(artistEmail) } });
  await prisma.user.upsert({ where: { email: buyerEmail }, update: { name: "Sample Collector", role: "USER", passwordHash: demoHash(buyerEmail) }, create: { email: buyerEmail, name: "Sample Collector", role: "USER", passwordHash: demoHash(buyerEmail) } });

  for (const [sortOrder, service] of services.entries()) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: { ...service, sortOrder },
      create: { ...service, sortOrder },
    });
  }

  // Add matching placeholder image files under public/seed/ before using these demo records in the UI.
  for (const artwork of artworks) {
    await prisma.artwork.upsert({
      where: { slug: artwork.slug },
      update: { ...artwork, status: "PUBLISHED", mediaUrl: `/seed/${artwork.slug}.jpg`, artistId: artist.id, startingBid: artwork.featured ? 200 : null, isAuctionEnabled: artwork.featured },
      create: { ...artwork, status: "PUBLISHED", mediaUrl: `/seed/${artwork.slug}.jpg`, artistId: artist.id, startingBid: artwork.featured ? 200 : null, isAuctionEnabled: artwork.featured },
    });
  }

  const exhibition = await prisma.exhibition.upsert({
    where: { slug: "light-and-form" },
    update: {
      title: "Light & Form",
      subtitle: "Selected works from the studio",
      description: "A collection exploring color, texture, and the changing light of the day.",
      venue: "Golden Art Painting Studio",
      startDate: new Date("2024-06-01T00:00:00.000Z"),
      isCurrent: true,
      coverUrl: "/seed/morning-gold.jpg",
    },
    create: {
      title: "Light & Form",
      slug: "light-and-form",
      subtitle: "Selected works from the studio",
      description: "A collection exploring color, texture, and the changing light of the day.",
      venue: "Golden Art Painting Studio",
      startDate: new Date("2024-06-01T00:00:00.000Z"),
      isCurrent: true,
      coverUrl: "/seed/morning-gold.jpg",
    },
  });

  for (const [sortOrder, artwork] of artworks.filter((item) => item.featured).entries()) {
    const record = await prisma.artwork.findUniqueOrThrow({ where: { slug: artwork.slug }, select: { id: true } });
    await prisma.exhibitionArtwork.upsert({
      where: { exhibitionId_artworkId: { exhibitionId: exhibition.id, artworkId: record.id } },
      update: { sortOrder },
      create: { exhibitionId: exhibition.id, artworkId: record.id, sortOrder },
    });
  }
  const buyer = await prisma.user.findUniqueOrThrow({ where: { email: buyerEmail } });
  const firstArtwork = await prisma.artwork.findUniqueOrThrow({ where: { slug: "morning-gold" } });
  const existingBids = await prisma.bid.count({ where: { exhibitionId: exhibition.id, artworkId: firstArtwork.id } });
  if (!existingBids) {
    await prisma.bid.createMany({ data: [
      { amount: 250, status: "OUTBID", artworkId: firstArtwork.id, exhibitionId: exhibition.id, bidderId: buyer.id },
      { amount: 300, status: "WINNING", artworkId: firstArtwork.id, exhibitionId: exhibition.id, bidderId: buyer.id },
    ] });
  }
  await prisma.savedArtwork.upsert({
    where: { userId_artworkId: { userId: buyer.id, artworkId: firstArtwork.id } },
    update: {},
    create: { userId: buyer.id, artworkId: firstArtwork.id },
  });
  if (!(await prisma.notification.count({ where: { userId: buyer.id } }))) {
    await prisma.notification.create({ data: { userId: buyer.id, type: "SYSTEM", title: "Welcome", message: "Welcome to Golden Art Painting.", link: "/account" } });
  }
  if (!(await prisma.activityLog.count({ where: { action: "SEED_INITIALIZED" } }))) {
    await prisma.activityLog.create({ data: { actorId: artist.id, actorEmail: artist.email, actorRole: "ARTIST", action: "SEED_INITIALIZED", entityType: "Exhibition", entityId: exhibition.id, summary: "Sample exhibition and bidding data initialized" } });
  }
}

main()
  .finally(async () => prisma.$disconnect())
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
