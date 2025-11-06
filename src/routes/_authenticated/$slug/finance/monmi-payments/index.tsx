import MonmiPaymentPage from "@/pages/store/finance/monmi-payment/list";
import { RoutesState } from "@/states/route.state";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSetRecoilState } from "recoil";

export const Route = createFileRoute(
  "/_authenticated/$slug/finance/monmi-payments/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  const setRoutesPath = useSetRecoilState(RoutesState);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Monmi payments",
      },
    ]);
  }, [setRoutesPath]);

  return <MonmiPaymentPage />;
}
