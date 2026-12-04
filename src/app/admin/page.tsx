import type { Metadata } from "next";
import { AdminApp, type AdminEntry } from "@/components/AdminApp";
import { allFirmwares, toCard } from "@/lib/catalog";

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
      image: c.image && !c.logo ? c.image : null,
      kind: f.kind,
      owner: c.owner,
    };
  });
  return <AdminApp entries={entries} />;
}
