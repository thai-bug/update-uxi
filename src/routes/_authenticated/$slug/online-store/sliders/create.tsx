import CreateSliderPage from "@/pages/store/online-store/sliders/create";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/online-store/sliders/create"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <CreateSliderPage />;
}
