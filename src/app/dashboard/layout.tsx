import { CustomerShell } from "@/components/dashboard/role-shells"

export default function CustomerDashboardLayout({ children }: { children: React.ReactNode }) {
  return <CustomerShell>{children}</CustomerShell>
}
