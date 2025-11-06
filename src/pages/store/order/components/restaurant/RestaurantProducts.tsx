import { useGetProductsQuery } from "@/hooks/sale";
import { CurrentStoreState } from "@/services/store/store.state";
import { Button, Card, Dropdown, List, Select, Typography } from "antd";
import { useCallback, useState } from "react";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";
import SelectProductModal from "./SelectProductModal";
import { useFieldArray, useFormContext } from "react-hook-form";
import { cloneDeep, round } from "lodash";
import ErrorText from "@/components/helpers/ErrorText";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";

const RestaurantProducts = () => {
  const {
    control,
    watch,
    formState: { errors },
  }: any = useFormContext<any>();

  const productsWatch = watch("products");

  const store = useRecoilValue(CurrentStoreState);
  const [searchProduct, setSearchProduct] = useState("");
  const searchProductCallback = useDebounceCallback(setSearchProduct, 500);
  const [selectedIndex, setSelectedIndex] = useState<number>();

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: "products",
    rules: {
      validate: (e) => {
        if (!e?.length) {
          return "Required at least one product";
        }
      },
    },
  });

  const [selectedProduct, setSelectedProduct] = useState();

  const { data: products } = useGetProductsQuery(
    {
      storeId: store?.id,
      storeSlug: store?.slug,
      search: searchProduct,
      limit: 20,
      page: 1,
    },
    { refetchOnWindowFocus: false, enabled: !!store?.id }
  );

  const handleModifyProductsList = useCallback(
    (productItem: any, index?: number) => {
      const products = cloneDeep(fields);

      if (index !== undefined) {
        update(index, productItem);
        return;
      }

      const existingItemIndex = products?.findIndex((item: any) => {
        if (item.id !== productItem.id) return false;

        const existingOptions = item.options || [];
        const newOptions = productItem.options || [];

        if (existingOptions.length !== newOptions.length) return false;

        const areOptionsSame = existingOptions.every((opt: any) =>
          newOptions.some((newOpt: any) => newOpt.id === opt.id)
        );

        const isNoteSame = item?.note === productItem?.note;

        return areOptionsSame && isNoteSame;
      });

      if (existingItemIndex !== -1) {
        update(existingItemIndex, productItem);
      } else {
        append(productItem);
      }
    },
    [append, fields, update]
  );

  return (
    <>
      <div>
        <Typography.Text strong>
          Products<span className="text-red-500">*</span>
        </Typography.Text>
        <div className="max-w-48">
          <Select
            showSearch
            className="w-full"
            placeholder="Search product"
            filterOption={false}
            options={products?.data?.map((item) => ({
              value: item?.id,
              label: item?.name,
            }))}
            value={selectedProduct}
            onChange={setSelectedProduct}
            onSearch={searchProductCallback}
            status={errors?.products && "error"}
          />
          <ErrorText message={errors?.products?.root?.message} />
        </div>

        <div className="mt-4">
          <List
            dataSource={productsWatch}
            renderItem={(item: any, index) => {
              // const tempPrice = item?.onlinePrice || 0;

              // const totalOfOptions = item?.options
              //   .map((i: any) => {
              //     return i?.isDefault
              //       ? { onlinePrice: 0 }
              //       : { onlinePrice: i.onlinePrice };
              //   })
              //   ?.reduce((total: number, option: any) => {
              //     return total + option?.onlinePrice;
              //   }, 0);

              // const totalOfItem = +(
              //   ((tempPrice + totalOfOptions) * item?.quantity) /
              //   100
              // ).toFixed(2);

              const options = item?.options
                ?.map((option: any) => {
                  return option?.data?.variant?.value;
                })
                ?.join(", ");

              return (
                <List.Item className="!w-full !px-0">
                  <Card className="w-full">
                    <div className="flex gap-2 justify-between">
                      <div className="flex gap-x-6">
                        <div className="flex flex-col gap-1">
                          <Typography.Text strong>
                            {item?.data?.name}
                          </Typography.Text>
                          <Typography.Text type="secondary">
                            {item?.description}
                          </Typography.Text>
                          <Typography.Text strong>
                            Price: ${round(item?.onlinePrice / 100, 2)}
                          </Typography.Text>
                          <Typography.Text>
                            Qty: {item?.quantity}
                          </Typography.Text>
                        </div>
                        <div className="flex flex-col gap-1">
                          <Typography.Text>
                            <strong>Note:</strong> {item?.note}
                          </Typography.Text>
                          <Typography.Text type="secondary">
                            Options: {options}
                          </Typography.Text>
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-between gap-2">
                        <Dropdown
                          trigger={["click"]}
                          menu={{
                            items: [
                              {
                                key: "1",
                                label: "Edit",
                                onClick: () => {
                                  setSelectedIndex(index);
                                  setSelectedProduct(item?.id);
                                },
                              },
                              {
                                key: "2",
                                label: (
                                  <span className="text-red-500">Delete</span>
                                ),
                                onClick: () => {
                                  remove(index);
                                },
                              },
                            ],
                          }}
                        >
                          {/* <Button type="text" icon={< />} /> */}
                        </Dropdown>

                        <div className="">
                          <div className="flex justify-center items-center gap-4 ">
                            <Button
                              onClick={() => {
                                if (item?.quantity === 1) {
                                  remove(index);
                                  return;
                                }

                                if (item?.quantity) {
                                  update(index, {
                                    ...item,
                                    quantity: item?.quantity - 1,
                                  });

                                  return;
                                }
                                remove(index);
                              }}
                              shape="circle"
                              icon={<MinusOutlined />}
                            />
                            <Typography.Text strong className="text-lg">
                              {item?.quantity}
                            </Typography.Text>

                            <Button
                              onClick={() => {
                                update(index, {
                                  ...item,
                                  quantity: item?.quantity + 1,
                                });
                              }}
                              shape="circle"
                              icon={<PlusOutlined />}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </List.Item>
              );
            }}
          />
        </div>
      </div>

      <SelectProductModal
        productId={selectedProduct}
        open={!!selectedProduct}
        selectedItem={productsWatch?.[selectedIndex as number]}
        onClose={() => {
          setSelectedProduct(undefined);
          setSearchProduct("");
          setSelectedIndex(undefined);
        }}
        onAdd={(info) => {
          handleModifyProductsList(info, selectedIndex);
          setSelectedProduct(undefined);
          setSearchProduct("");
          setSelectedIndex(undefined);
        }}
      />
    </>
  );
};

export default RestaurantProducts;
