import { useGetStoreDetailQuery } from "@/hooks/store";
import {
  useGetTemplateDetailQuery,
  useGetTemplateDomainsQuery,
} from "@/hooks/theme";
import {
  CloudUploadOutlined,
  EditOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
  Button,
  Card,
  Collapse,
  CollapseProps,
  Tooltip,
  Typography,
} from "antd";
import { useMemo } from "react";
import ThemeOverview from "./components/ThemeOverview";
import CustomDomains from "./components/CustomDomains";

const routeApi = getRouteApi(
  "/_authenticated/$slug/online-store/themes/$code/"
);

const ThemeDetailPage = () => {
  const { slug, code } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: template,
    isLoading,
    isRefetching,
    isFetching,
    refetch,
  } = useGetTemplateDetailQuery(
    code,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const {
    data: domains,
    isLoading: isLoadingDomains,
    isFetching: isFetchingDomains,
    isRefetching: isRefetchingDomains,
    refetch: refetchDomains,
  } = useGetTemplateDomainsQuery(
    code,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <ThemeOverview data={template} />,
      },
      {
        key: "custom-domains",
        label: <Typography.Text strong>Custom domains</Typography.Text>,
        extra: (
          <Button
            loading={
              isLoadingDomains || isFetchingDomains || isRefetchingDomains
            }
            size="small"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              refetchDomains();
            }}
            icon={<ReloadOutlined />}
          />
        ),
        children: (
          <CustomDomains
            theme={template}
            domains={domains || []}
            refetch={refetchDomains}
          />
        ),
      },
    ];
  }, [
    domains,
    isFetchingDomains,
    isLoadingDomains,
    isRefetchingDomains,
    refetchDomains,
    template,
  ]);

  return (
    <Card
      title={`Theme ${template?.name || ""}`}
      loading={isLoading}
      extra={
        <div className="flex gap-2 justify-between">
          <Link to={`/$slug/online-store/themes/${code}/editor`}>
            <Tooltip title="Enter theme editor">
              <Button
                variant="dashed"
                color="orange"
                icon={<CloudUploadOutlined />}
              />
            </Tooltip>
          </Link>

          <Link to={`/$slug/online-store/themes/${code}/edit`}>
            <Tooltip title="Update theme">
              <Button variant="outlined" color="blue" icon={<EditOutlined />} />
            </Tooltip>
          </Link>

          <Button
            icon={<ReloadOutlined />}
            onClick={() => refetch()}
            loading={isLoading || isRefetching || isFetching}
          />
        </div>
      }
    >
      <Collapse
        items={collapseItems}
        defaultActiveKey={["general-info", "custom-domains"]}
      />
    </Card>
  );
};

export default ThemeDetailPage;
