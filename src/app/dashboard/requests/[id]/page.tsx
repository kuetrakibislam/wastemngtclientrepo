import { CustomerRequestDetailView } from "@/components/customer/request-detail-view"

export default async function CustomerRequestDetailPage({
  params,
}: PageProps<"/dashboard/requests/[id]">) {
  const { id } = await params
  return <CustomerRequestDetailView id={id} />
}
