import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/(auth)/sign-out")({
  component: RouteComponent,
});

function RouteComponent() {
  useEffect(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    window.location.href = "/sign-in";
  }, []);

  return <></>;
}
