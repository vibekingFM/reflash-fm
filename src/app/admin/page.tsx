import type { Metadata } from "next";
import { AdminApp, type AdminEntry } from "@/components/AdminApp";
import { allFirmwares, generatedAt, toCard } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const entries: AdminEntry[] = allFirmwares.map((f) => {
    const c = toCard(f);
    return {
      id: f.id,
      name: f.name,
      device: c.deviceLabel,
      description: f.description,
      image: c.image,
      kind: f.kind,
      owner: c.owner,
      autoTier: f.quality?.tier ?? "normal",
      reasons: f.quality?.reasons ?? [],
      picture: f.quality?.picture ?? "none",
      stars: f.github?.stars ?? 0,
      createdAt: f.github?.createdAt ?? null,
    };
  });
  return <AdminApp entries={entries} generatedAt={generatedAt} />;
}
