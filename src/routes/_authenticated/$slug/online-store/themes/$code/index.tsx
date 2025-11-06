import ThemeDetailPage from "@/pages/store/online-store/themes/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/online-store/themes/$code/"
)({
  component: () => <ThemeDetailPage />,
});
