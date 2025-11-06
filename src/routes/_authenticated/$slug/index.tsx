import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated/$slug/")({
  component: RouteComponent,
});

const routeApi = getRouteApi("/_authenticated/$slug/");

function RouteComponent() {
  const { slug } = routeApi.useParams();
  const navigate = routeApi.useNavigate();

  useEffect(() => {
    navigate({
      to: `/${slug}/orders`,
    });
  }, [navigate, slug]);

  return <></>;
}
