import ConversationsPage from "@/pages/store/contact-center/conversation";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/contact-center/conversations/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <ConversationsPage />;
}
