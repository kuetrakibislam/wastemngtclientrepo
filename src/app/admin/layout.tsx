import { AdminShell } from "@/components/dashboard/role-shells"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>
}
