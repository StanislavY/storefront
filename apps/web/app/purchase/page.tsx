import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default async function PurchaseAliasPage({
  searchParams
}: {
  searchParams: SearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const cellId = readString(resolvedSearchParams.cell_id);
  const lockerId = readString(resolvedSearchParams.locker_id);

  if (!cellId || !lockerId) {
    redirect("/");
  }

  redirect(`/product?cell_id=${encodeURIComponent(cellId)}&locker_id=${encodeURIComponent(lockerId)}`);
}
