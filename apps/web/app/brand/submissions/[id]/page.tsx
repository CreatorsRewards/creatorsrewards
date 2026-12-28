import { notFound } from "next/navigation";

import { SubmissionReviewScreen } from "@/app/components/brand/BrandScreens";
import { brandSubmissionById } from "@/lib/brand-data";

export default async function BrandSubmissionReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const submission = brandSubmissionById(id);

  if (!submission) notFound();

  return <SubmissionReviewScreen submission={submission} />;
}
