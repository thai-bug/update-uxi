import KYCPage from "@/pages/store/kyc";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/kyc/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <KYCPage />;
}
