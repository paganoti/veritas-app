import { Cross } from "lucide-react";
import Link from "next/link";

export function PublicBrand() {
  return (
    <Link href="/" aria-label="Veritas, página inicial" className="public-brand">
      <Cross size={27} strokeWidth={1.25} aria-hidden="true" />
      <span>Veritas</span>
    </Link>
  );
}
