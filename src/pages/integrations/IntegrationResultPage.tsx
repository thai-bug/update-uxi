import { getRouteApi } from "@tanstack/react-router";
import React, { useCallback } from "react";
import EBayIntegrationResult from "./components/EBayIntegrationResult";

const routeApi = getRouteApi("/integrations/$platform");

const IntegrationResultPage = () => {
  const { platform } = routeApi.useParams();
  const queries = routeApi.useSearch();

  const renderResult = useCallback(() => {
    switch (platform) {
      case "e-bay":
        return <EBayIntegrationResult {...queries} />;
    }
  }, [platform, queries]);

  return <div className="h-screen w-screen">{renderResult()}</div>;
};

export default IntegrationResultPage;
