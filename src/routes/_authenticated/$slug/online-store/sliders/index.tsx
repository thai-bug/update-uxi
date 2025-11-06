// import SlidersListPage from "@/pages/store/online-store/sliders/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/online-store/sliders/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <></>;
  // <SlidersListPage />;
}
