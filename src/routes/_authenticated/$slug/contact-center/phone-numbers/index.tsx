import PhoneNumbersPage from "@/pages/store/contact-center/phone-number";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/contact-center/phone-numbers/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <PhoneNumbersPage />;
}
