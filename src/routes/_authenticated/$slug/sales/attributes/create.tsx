import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/attributes/create"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <></>;
}
