import SettingPage from "@/pages/store/setting";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/setting/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <SettingPage />;
}
