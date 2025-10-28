"use client";

import { AddEditCodeStockForm } from "@/components/code-stock/add-edit-code-form";
import { useParams } from "next/navigation";

export default function CodeStockDetail() {
  const params = useParams();
  const codeId = params.id;

  return <AddEditCodeStockForm codeId={codeId as string} />;
}
