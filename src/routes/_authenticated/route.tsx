import AuthLayout from "@/components/layouts/AuthLayout";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated")({
  component: RouteComponent,
});

function RouteComponent() {
  useEffect(() => {
    document.title = "Merchant Dashboard";
  }, []);

  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  );
}
