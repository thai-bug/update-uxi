import { useGetProductDetailQuery } from "@/hooks/sale";
import { CurrentStoreState } from "@/services/store/store.state";
import { Button, Checkbox, Input, Modal, Radio, Space, Typography } from "antd";
import { ErrorBoundary } from "react-error-boundary";
import React, { FC, useCallback, useEffect, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";
import lodash, { cloneDeep } from "lodash";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";

interface SelectProductModalProps {
  open?: boolean;
  productId?: string;
  onClose?: () => void;
  onAdd?: (info: any) => void;
  selectedItem?: any;
}

const SelectProductModal: FC<SelectProductModalProps> = ({
  open,
  selectedItem,
  productId,
  onClose,
  onAdd,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const [selectedOptions, setSelectedOptions] = useState<any[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [isShow, setIsShow] = useState(false);

  const [note, setNote] = useState("");

  const { data: product } = useGetProductDetailQuery(
    productId as string,
    {
      storeId: store?.id,
      isGettingOptions: true,
    },
    {
      enabled: !!productId,
      refetchOnWindowFocus: false,
    }
  );

  const attributes = useMemo(() => {
    if (!product) {
      return [];
    }
    const grouped = lodash(product?.productOptions || [])
      .groupBy((item) => item?.variant?.attribute?.id)
      .map((items) => ({
        id: items[0]?.variant?.attribute?.id,
        name: items[0]?.variant?.attribute?.name,
        type: items[0]?.variant?.attribute?.type,
        variants: items?.map((item) => ({
          id: item?.variant?.id,
          value: item?.variant?.value,
          option: {
            id: item?.id,
            isDefault: item?.isDefault,
            onlinePrice: item?.onlinePrice,
          },
        })),
      }))
      .value();

    return grouped;
  }, [product]);

  const total = useMemo(() => {
    const tempPrice = product?.onlinePrice || 0;

    const totalOfOptions = selectedOptions
      .map((i) => {
        return i?.isDefault
          ? { onlinePrice: 0 }
          : { onlinePrice: i.onlinePrice };
      })
      ?.reduce((total, option) => {
        return total + option?.onlinePrice;
      }, 0);

    return (((tempPrice + totalOfOptions) * quantity) / 100).toFixed(2);
  }, [quantity, selectedOptions, product]);

  const handleAddProductToCart = useCallback(() => {
    const productOptions = selectedOptions?.map((option) => ({
      id: option?.optionId,
      quantity: 1,
      onlinePrice: option?.onlinePrice,
      isDefault: option?.isDefault,
      attributeId: option?.attributeId || option?.variant?.attribute?.id,
      data: {
        variant: {
          id: option?.variant?.id,
          value: option?.variant?.value,
          attribute: {
            id: option?.variant?.attribute?.id,
            name: option?.variant?.attribute?.name,
          },
        },
      },
    }));

    if (!product?.id) {
      return;
    }

    const productItem = {
      id: product.id,
      quantity,
      note,
      options: productOptions,
      onlinePrice: product?.onlinePrice,
      data: {
        name: product?.name,
        image: product?.image,
      },
    };

    onAdd?.(productItem);

    setSelectedOptions([]);
    setQuantity(1);
    setNote("");
    setIsShow(false);
  }, [note, onAdd, product, quantity, selectedOptions]);

  useEffect(() => {
    if (product?.productOptions) {
      const defaultOptions = product.productOptions
        ?.filter((option: any) => option.isDefault)
        ?.map((option: any) => ({
          ...option,
          attributeId: option?.variant?.attribute?.id,
          optionId: option?.id,
          onlinePrice: option?.onlinePrice,
          isDefault: option.isDefault,
        }));
      setSelectedOptions(defaultOptions);
    }
  }, [product]);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (selectedItem) {
      setSelectedOptions(
        selectedItem?.options?.map((item: any) => ({
          ...item,
          optionId: item?.id,
        })) || []
      );

      setQuantity(selectedItem?.quantity || 1);
      setNote(selectedItem?.note);
    }

    setIsShow(true);
  }, [open, selectedItem]);

  return (
    <ErrorBoundary fallbackRender={() => <div>Unable to load product.</div>}>
      <Modal
        open={open}
        title={`Add product ${product?.name}`}
        onCancel={onClose}
        okText={selectedItem !== undefined ? "Update" : "Add"}
        onOk={handleAddProductToCart}
      >
        {isShow && (
          <div className="flex flex-col gap-2 overflow-y-auto ">
            <div>
              <div>
                <img src={product?.image} className="w-full object-contain" />
              </div>

              <div className="">
                <Typography.Text strong>{product?.name}</Typography.Text>
                {/* <p className="text-[#7A7A7A] text-xs">{product?.descriptions}</p> */}
              </div>
            </div>

            {!!attributes?.length && (
              <div className="">
                {attributes?.map((attribute: any, index: number) => {
                  const selectedValue = attribute?.variants?.find(
                    (variant: any) => {
                      const selectOption = selectedOptions?.find((item) => {
                        return (
                          item?.optionId === variant?.option?.id ||
                          item.id === variant?.option?.id
                        );
                      });

                      return selectOption;
                    }
                  );

                  const value =
                    selectedValue ||
                    attribute?.variants?.find(
                      (variant: any) => variant?.option?.isDefault
                    );

                  return (
                    <div className="py-2" key={index}>
                      <Typography.Text strong>
                        {attribute?.name}
                      </Typography.Text>
                      {attribute?.type === "SINGLE" && (
                        <React.Fragment key={attribute?.id}>
                          <Radio.Group
                            className="gap-3 flex flex-col"
                            defaultValue={value?.option?.id}
                            onChange={(value) => {
                              setSelectedOptions((prev: any[]) => {
                                const temp = cloneDeep(prev);
                                const selectVariant = attribute?.variants?.find(
                                  (variant: any) =>
                                    variant?.option?.id === value?.target.value
                                );

                                const tempOptions = temp?.filter(
                                  (item: any) =>
                                    item?.attributeId !== attribute?.id
                                );

                                return [
                                  ...tempOptions,
                                  {
                                    attributeId: attribute?.id,
                                    optionId: value?.target.value,
                                    onlinePrice:
                                      selectVariant?.option?.onlinePrice,
                                    isDefault: selectVariant?.option?.isDefault,
                                    variant: selectVariant,
                                  },
                                ];
                              });
                            }}
                            options={attribute?.variants?.map(
                              (variant: any) => {
                                let price = "";
                                if (!variant?.option?.isDefault) {
                                  price = `+${(
                                    variant?.option?.onlinePrice / 100
                                  )?.toFixed(2)}`;
                                }
                                return {
                                  key: variant?.option?.id,
                                  value: variant?.option?.id,
                                  label: `${variant?.value} ${price}`,
                                };
                              }
                            )}
                          />
                        </React.Fragment>
                      )}

                      {attribute?.type === "MULTIPLE" && (
                        <div className="mt-2">
                          <Space direction="vertical">
                            {attribute?.variants?.map(
                              (variant: any, index: number) => {
                                let price = "";
                                if (!variant?.option?.isDefault) {
                                  price = `+${(
                                    variant?.option?.onlinePrice / 100
                                  )?.toFixed(2)}`;
                                }

                                return (
                                  <Checkbox
                                    key={index}
                                    checked={selectedOptions?.some(
                                      (item) =>
                                        item?.optionId === variant?.option?.id
                                    )}
                                    value={variant?.option?.id}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setSelectedOptions((prev: any[]) => {
                                        const temp = cloneDeep(prev);
                                        const tempOptions = temp?.filter(
                                          (item: any) =>
                                            item?.attributeId === attribute?.id
                                        );
                                        if (checked) {
                                          return [
                                            ...tempOptions,
                                            {
                                              attributeId: attribute?.id,
                                              optionId: variant?.option?.id,
                                              onlinePrice:
                                                variant?.option?.onlinePrice,
                                              isDefault:
                                                variant?.option?.isDefault,
                                              variant: variant,
                                            },
                                          ];
                                        } else {
                                          return tempOptions.filter(
                                            (item: any) =>
                                              item?.optionId !==
                                              variant?.option?.id
                                          );
                                        }
                                      });
                                    }}
                                  >
                                    {variant?.value} {price}
                                  </Checkbox>
                                );
                              }
                            )}
                          </Space>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className=" ">
              <Input.TextArea
                placeholder="Note product"
                className="resize-none "
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <>
              <div className="grid gap-3">
                <div className="flex justify-between items-center">
                  <Typography.Text strong>
                    Total: <span>${total}</span>
                  </Typography.Text>

                  <div className="flex justify-center items-center gap-4 ">
                    <Button
                      onClick={() => {
                        setQuantity((prev) => {
                          return prev > 1 ? prev - 1 : 1;
                        });
                      }}
                      shape="circle"
                      icon={<MinusOutlined />}
                    />
                    <Typography.Text strong className="text-lg">
                      {quantity}
                    </Typography.Text>

                    <Button
                      shape="circle"
                      onClick={() => setQuantity((prev) => prev + 1)}
                      icon={<PlusOutlined />}
                    />
                  </div>
                </div>
              </div>
            </>
          </div>
        )}
      </Modal>
    </ErrorBoundary>
  );
};

export default SelectProductModal;
