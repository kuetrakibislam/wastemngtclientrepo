import { OperatorShell } from "@/components/dashboard/role-shells"

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return <OperatorShell>{children}</OperatorShell>
}
