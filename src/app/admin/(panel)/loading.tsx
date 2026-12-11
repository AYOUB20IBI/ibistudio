import { TableSkeleton } from "@/components/admin/page-header";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Chargement">
      <div className="mb-6 border-b border-line pb-5">
        <div className="h-8 w-56 animate-pulse bg-line" />
        <div className="mt-2 h-4 w-80 max-w-full animate-pulse bg-line/60" />
      </div>
      <TableSkeleton />
    </div>
  );
}
