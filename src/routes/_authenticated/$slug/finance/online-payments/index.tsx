import OnlinePaymentPage from "@/pages/store/finance/online-payment/list";
import { RoutesState } from "@/states/route.state";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSetRecoilState } from "recoil";

export const Route = createFileRoute(
  "/_authenticated/$slug/finance/online-payments/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  const setRoutesPath = useSetRecoilState(RoutesState);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Online payments",
      },
    ]);
  }, [setRoutesPath]);

  return <OnlinePaymentPage />;
}
