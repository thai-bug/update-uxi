import ThemeEditorPage from "@/pages/store/online-store/themes/editor";
import { StoreLayoutState } from "@/states/store-layout.state";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSetRecoilState } from "recoil";

export const Route = createFileRoute(
  "/_authenticated/$slug/online-store/themes/$code/editor/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  const setStoreLayout = useSetRecoilState(StoreLayoutState);

  useEffect(() => {
    setStoreLayout(false);

    return () => {
      setStoreLayout(true);
    };
  }, [setStoreLayout]);

  return <ThemeEditorPage />;
}
