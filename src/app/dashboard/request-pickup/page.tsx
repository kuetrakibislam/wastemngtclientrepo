import { RequestPickupForm } from "@/components/customer/request-pickup-form"
import { PageHeader } from "@/components/shared/dashboard-ui"

export default function RequestPickupPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="New pickup"
        title="Request a waste pickup"
        description="Tell us what you'd like collected, where and when. An admin reviews every request and assigns an operator to your pickup."
      />
      <RequestPickupForm />
    </div>
  )
}
