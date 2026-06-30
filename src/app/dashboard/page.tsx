import { prisma } from "@/lib/prisma";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // Query trips in descending order of creation
  const trips = await prisma.trip.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  // Map dates and timestamps to ISO strings to prevent client-boundary serialization errors
  const serializedTrips = trips.map((t) => ({
    ...t,
    startDate: t.startDate.toISOString(),
    endDate: t.endDate.toISOString(),
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }));

  return <DashboardClient trips={serializedTrips} />;
}
