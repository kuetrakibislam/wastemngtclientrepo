import { OperatorRequestDetail } from "@/components/operator/operator-request-detail"

export default async function OperatorRequestDetailPage({
  params,
}: PageProps<"/operator/requests/[id]">) {
  const { id } = await params
  return <OperatorRequestDetail id={id} />
}
