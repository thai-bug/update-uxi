import APIKeyPage from "@/pages/store/developer/api-key";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/developer/api-keys"
)({
  component: () => <APIKeyPage />,
});
