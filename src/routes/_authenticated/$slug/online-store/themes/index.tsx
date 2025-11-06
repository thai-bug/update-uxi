import ThemesListPage from "@/pages/store/online-store/themes/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/online-store/themes/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <ThemesListPage />;
}
