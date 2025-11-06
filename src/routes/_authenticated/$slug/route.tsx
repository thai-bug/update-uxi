import StoreLayout from "@/components/layouts/StoreLayout";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { createFileRoute, Outlet, useParams } from "@tanstack/react-router";
import { Spin } from "antd";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated/$slug")({
  component: RouteComponent,
});

function RouteComponent() {
  const { slug } = useParams({
    from: "/_authenticated/$slug",
  });

  const { isLoading } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (slug === "undefined") {
      window.location.href = "/";
    }
  }, [slug]);

  return (
    <StoreLayout slug={slug}>{isLoading ? <Spin /> : <Outlet />}</StoreLayout>
  );
}
