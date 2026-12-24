import { AdminRequestDetail } from "@/components/admin/admin-request-detail"

export default async function AdminRequestDetailPage({
  params,
}: PageProps<"/admin/requests/[id]">) {
  const { id } = await params
  return <AdminRequestDetail id={id} />
}
