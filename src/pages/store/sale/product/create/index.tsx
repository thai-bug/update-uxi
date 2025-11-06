import { getRouteApi } from "@tanstack/react-router";
import { Card } from "antd";

import { useGetStoreDetailQuery } from "@/hooks/store";
import CreateProductGeneralInfo from "./components/CreateProductGeneralInfo";
import { useEffect } from "react";
import { RoutesState } from "@/states/route.state";
import { useSetRecoilState } from "recoil";

const routeApi = getRouteApi("/_authenticated/$slug/sales/products/create");

const AddProductPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { slug } = routeApi.useParams();

  const { isLoading: isLoadingStore } = useGetStoreDetailQuery(slug);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Products",
        path: `/${slug}/sales/products`,
      },
      {
        name: `Create product`,
      },
    ]);
  }, [setRoutesPath, slug]);

  return (
    <Card title="Add product" loading={isLoadingStore}>
      <CreateProductGeneralInfo />
    </Card>
  );
};

export default AddProductPage;
