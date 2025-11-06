import {
  useGetMonmiCatalogDetailProviderShippingQuery,
  useGetMonmiCatalogDetailProviderVariantsQuery,
  useGetMonmiCatalogDetailQuery,
} from "@/hooks/monmi-pod";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  DollarCircleOutlined,
} from "@ant-design/icons";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Divider,
  Image,
  Input,
  List,
  Select,
  Skeleton,
  Typography,
} from "antd";
import classNames from "classnames";
import { round } from "lodash";
import { useEffect, useState } from "react";
import PreviewProductImportModal from "./components/PreviewProductImportModal";
import { RoutesState } from "@/states/route.state";
import { useSetRecoilState } from "recoil";
import { useGetStoreDetailQuery } from "@/hooks/store";

const routeApi = getRouteApi(
  "/_authenticated/$slug/integrations/monmi-pod/catalogs/$id"
);

const CatalogDetailPage = () => {
  const { id, slug } = routeApi.useParams();

  const setRoutesPath = useSetRecoilState(RoutesState);

  const [openPreview, setOpenPreview] = useState<boolean>(false);

  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [selectedShippingIndex, setSelectedShippingIndex] = useState<any>(null);
  const [variants, setVariants] = useState<any[]>([]);
  const [filteredVariants, setFilteredVariants] = useState<any[]>([]);
  const [selectedVariants, setSelectedVariants] = useState<any[]>([]);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data, isLoading: isLoadingCatalog } = useGetMonmiCatalogDetailQuery(
    id,
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: providerVariants } =
    useGetMonmiCatalogDetailProviderVariantsQuery(id, selectedProvider, {
      refetchOnWindowFocus: false,
      enabled: !!selectedProvider,
    });

  const { data: providerShipping, isLoading } =
    useGetMonmiCatalogDetailProviderShippingQuery(id, selectedProvider, {
      refetchOnWindowFocus: false,
      enabled: !!selectedProvider,
    });

  const [selectImage, setSelectImage] = useState<number>(0);

  useEffect(() => {
    const filteredShippingByIndex =
      providerShipping?.profiles?.[selectedShippingIndex];

    if (!filteredShippingByIndex) return;

    const variantIds = filteredShippingByIndex?.variant_ids;

    const matchedVariants = providerVariants?.variants
      ?.filter((variant: any) => {
        return variantIds?.includes(variant?.id);
      })
      ?.map((variant: any) => {
        return {
          ...variant,
          minPrice: {
            price: filteredShippingByIndex?.first_item?.cost,
            currency: filteredShippingByIndex?.first_item?.currency,
          },
        };
      });

    setVariants(matchedVariants);
  }, [selectedShippingIndex, providerShipping, providerVariants]);

  useEffect(() => {
    setFilteredVariants(variants);
  }, [selectedProvider, variants]);

  useEffect(() => {
    setRoutesPath([
      {
        path: `/${store?.slug}/integrations/monmi-pod`,
        name: "Catalogs",
      },
      {
        name: data?.title,
      },
    ]);
  }, [data?.title, setRoutesPath, store?.slug]);

  return (
    <>
      <Card title={`Catalog ${data?.title || ""}`}>
        <div className="grid gap-2">
          <div className="grid md:grid-cols-3 gap-2">
            <div className="flex gap-2 flex-col">
              <Image src={data?.images?.[selectImage]} width={450} />

              <div className="flex items-center gap-2 ">
                <Button
                  icon={<ArrowLeftOutlined />}
                  onClick={() => {
                    setSelectImage((prev) => {
                      if (prev === 0) return data?.images?.length - 1;
                      return prev - 1;
                    });
                  }}
                />
                <div className="flex gap-2 max-w-[360px] overflow-y-scroll">
                  {data?.images?.map((image: string, index: number) => (
                    <div
                      key={index}
                      className="cursor-pointer "
                      onClick={() => setSelectImage(index)}
                    >
                      <Image
                        preview={false}
                        src={image}
                        height={80}
                        width={80}
                      />
                    </div>
                  ))}
                </div>
                <Button
                  icon={<ArrowRightOutlined />}
                  onClick={() => {
                    setSelectImage((prev) => {
                      if (prev === data?.images?.length - 1) return 0;
                      return prev + 1;
                    });
                  }}
                />
              </div>
            </div>

            <div className="col-span-2">
              <Typography.Title level={4}>{data?.title}</Typography.Title>

              {data?.description && (
                <div
                  dangerouslySetInnerHTML={{
                    __html: data?.description,
                  }}
                  className="max-h-64 overflow-y-scroll"
                />
              )}
            </div>
          </div>

          <Divider />

          <div className="grid gap-1">
            <Typography.Title level={5}>Providers</Typography.Title>
            {isLoadingCatalog && <Skeleton active />}

            <Select
              placeholder="Select provider"
              value={selectedProvider}
              options={data?.printProviders?.map((provider: any) => ({
                label: provider?.title,
                value: provider?.id,
              }))}
              onChange={setSelectedProvider}
            />

            {providerShipping && (
              <>
                {isLoading && <Skeleton active />}
                {!isLoading && (
                  <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-2 mt-2">
                    {providerShipping?.profiles?.map(
                      (shipping: any, index: number) => (
                        <div
                          key={index}
                          className={classNames(
                            "grid gap-1  rounded-lg border py-2 px-4 cursor-pointer hover:bg-gray-50",
                            {
                              "bg-gray-50": index === selectedShippingIndex,
                            }
                          )}
                          onClick={() => setSelectedShippingIndex(index)}
                        >
                          <div className="flex gap-12">
                            {/* <div>
                              <div className="flex gap-2 items-center">
                                {shipping?.countries?.map(
                                  (country: string, index: number) => (
                                    <div
                                      key={index}
                                      className="flex gap-1 items-center"
                                    >
                                      <FlagOutlined />
                                      <Typography.Text strong>
                                        {startCase(toUpper(country))}
                                      </Typography.Text>
                                    </div>
                                  )
                                )}
                              </div>
                              <Typography.Title level={5}>
                                {shipping?.title}
                              </Typography.Title>
                            </div> */}
                            <div>
                              <div className="flex gap-1">
                                <DollarCircleOutlined />
                                <Typography.Text strong>
                                  First item
                                </Typography.Text>
                              </div>

                              <Typography.Text strong className="text-lg">
                                <span>{shipping?.first_item?.currency}</span>{" "}
                                <span>
                                  {round(
                                    (shipping?.first_item?.cost * 1.15) / 100,
                                    2
                                  )}
                                </span>
                              </Typography.Text>
                            </div>

                            <div>
                              <div className="flex gap-1">
                                <DollarCircleOutlined />
                                <Typography.Text strong>
                                  Additional items
                                </Typography.Text>
                              </div>

                              <Typography.Text strong className="text-lg">
                                <span>
                                  {shipping?.additional_items?.currency}
                                </span>{" "}
                                <span>
                                  {round(
                                    (shipping?.additional_items?.cost * 1.15) /
                                      100,
                                    2
                                  )}
                                </span>
                              </Typography.Text>
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <Divider />
          {!!variants?.length && (
            <div className="grid gap-1">
              <Typography.Title level={5}>Variants</Typography.Title>
              <div className="grid gap-2 md:flex md:justify-between">
                <Input.Search
                  placeholder="Search..."
                  onSearch={(value) => {
                    const foundVariants = variants?.filter((variant: any) =>
                      variant?.title
                        ?.toLowerCase()
                        ?.includes(value?.toLowerCase())
                    );

                    setFilteredVariants(foundVariants);
                  }}
                />

                <Button
                  disabled={!selectedVariants?.length}
                  onClick={() => {
                    setOpenPreview(true);
                  }}
                >
                  Start design
                </Button>
              </div>

              <div className="my-2">
                <Typography.Text strong className="text-gray-400 italic">
                  Select variants and start design
                </Typography.Text>
              </div>

              <List
                dataSource={filteredVariants}
                pagination={{
                  pageSize: 10,
                }}
                renderItem={(variant: any) => {
                  const optionKeys = Object.keys(variant?.options);
                  const optionValues: any[] = Object.values(variant?.options);
                  return (
                    <List.Item
                      className={classNames("cursor-pointer rounded-md my-2", {
                        "border-green-300 border-[2px]": selectedVariants
                          ?.map((item) => item?.id)
                          ?.includes(variant?.id),
                      })}
                      onClick={() => {
                        if (
                          selectedVariants
                            ?.map((item) => item?.id)
                            ?.includes(variant?.id)
                        ) {
                          setSelectedVariants((prev) => {
                            return prev?.filter(
                              ({ id }: any) => id !== variant?.id
                            );
                          });

                          return;
                        }

                        setSelectedVariants([
                          ...selectedVariants,
                          {
                            ...variant,
                            minPrice: round(
                              (variant?.minPrice?.price * 1.15) / 100,
                              2
                            ),
                          },
                        ]);
                      }}
                      actions={[
                        <div className="flex  gap-2 flex-col items-start">
                          <Typography.Text strong className="">
                            Min price:
                          </Typography.Text>{" "}
                          <Typography.Text className="text-lg">
                            {variant?.minPrice?.currency}$
                            {round((variant?.minPrice?.price * 1.15) / 100, 2)}
                          </Typography.Text>
                        </div>,
                      ]}
                    >
                      <List.Item.Meta
                        title={
                          <Typography.Text strong className="text-lg">
                            {variant.title}
                          </Typography.Text>
                        }
                        description={optionKeys?.map((key, index) => (
                          <div key={index}>
                            <span className="capitalize font-semibold">
                              {key}:{" "}
                            </span>
                            <span className="">{optionValues?.[index]}</span>
                          </div>
                        ))}
                      />
                    </List.Item>
                  );
                }}
              />
            </div>
          )}
        </div>
      </Card>

      {openPreview && (
        <PreviewProductImportModal
          open={openPreview}
          onClose={() => {
            setOpenPreview(false);
            setSelectedVariants([]);
          }}
          onSuccess={() => {
            setOpenPreview(false);
            setSelectedVariants([]);
          }}
          data={{
            catalogId: id,
            printProviderId: selectedProvider,
            variants: selectedVariants,
          }}
        />
      )}
    </>
  );
};

export default CatalogDetailPage;
