import { getRouteApi } from "@tanstack/react-router";
import { Card } from "antd";
import PromotionCodesList from "../../components/PromotionCodesList";
import { useGetStoreDetailQuery } from "@/hooks/store";

const routeApi = getRouteApi("/_authenticated/$slug/discount/promotion-codes/");

const PromotionCodesListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  return (
    <Card title="Promotion codes list">
      <PromotionCodesList
        queries={{
          ...queries,
          storeSlug: store?.slug,
        }}
        onSearch={(value) => {
          navigate({
            search: {
              ...queries,
              search: value,
            },
          });
        }}
        onChange={(page, limit) => {
          navigate({
            search: {
              ...queries,
              page,
              limit,
            },
          });
        }}
      />
    </Card>
  );
};

export default PromotionCodesListPage;
