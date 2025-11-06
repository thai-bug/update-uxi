import { IProduct, IProductOption } from "@/services/sale/product/product.type";
import { Button, Table, TableProps, Tag } from "antd";
import { FC, useEffect, useMemo, useState } from "react";
import CreateProductOptionModal from "./CreateProductOptionModal";
import { IVariant } from "@/services/sale/variant/variant.type";
import { convertNumberWithCommas } from "@/utils/string";
import { useMutation } from "@tanstack/react-query";
import { deleteProductOption } from "@/services/sale/product/product.api";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { cloneDeep } from "lodash";
import { dayjs } from "@/utils/dayjs";
import { DeleteOutlined, PlusCircleOutlined } from "@ant-design/icons";

interface ProductOptionsTableProps {
  data: Partial<IProductOption>[];
  product: Partial<IProduct>;
  addable?: boolean;
  deletable?: boolean;
  editable?: boolean;
  refetch?: () => void;
}

const ProductOptionsTable: FC<ProductOptionsTableProps> = ({
  data,
  product,
  addable,
  deletable,
  editable,
  refetch,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const [openCreate, setOpenCreate] = useState(false);
  const [options, setOptions] = useState<Partial<IProductOption>[]>(data);
  const [selectedOption, setSelectedOption] =
    useState<Partial<IProductOption>>();

  const deleteMutation = useMutation({
    mutationFn: deleteProductOption,
    onSuccess: (_, { id }) => {
      setOptions((prev) => prev.filter((item) => item.id !== id));
    },
    onError: () => {
      refetch?.();
    },
  });

  const columns: TableProps<Partial<IProductOption>>["columns"] =
    useMemo(() => {
      return [
        {
          title: "Variant",
          dataIndex: "variant",
          render(value: Partial<IVariant>) {
            return value?.value;
          },
        },
        {
          title: "Attribute",
          dataIndex: "variant",
          key: "attribute",
          render(value: Partial<IVariant>) {
            return `${value?.attribute?.name}${value?.attribute?.unit ? ` (${value?.attribute?.unit})` : ""}`;
          },
        },
        {
          title: `Price (${store?.currency || "AUD"})`,
          dataIndex: "price",
          render(value: number) {
            return convertNumberWithCommas((value || 0) / 100);
          },
        },
        {
          title: `Online Price (${store?.currency || "AUD"})`,
          dataIndex: "onlinePrice",
          render(value: number) {
            return convertNumberWithCommas((value || 0) / 100);
          },
        },
        {
          title: "Default",
          dataIndex: "isDefault",
          render(value: boolean) {
            return value && <Tag color="green">Default</Tag>;
          },
        },
        {
          dataIndex: "id",
          key: "actions",
          render: (id: string) => {
            return (
              <div
                className="flex gap-2"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                {deletable && (
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() =>
                      deleteMutation.mutate({
                        id,
                        storeId: store?.id as string,
                      })
                    }
                  />
                )}
              </div>
            );
          },
        },
      ];
    }, [deletable, deleteMutation, store?.currency, store?.id]);

  useEffect(() => {
    if (!data) {
      return;
    }

    setOptions(data);
  }, [data]);

  useEffect(() => {
    setOptions(
      data?.sort((a, b) => dayjs(b.createdAt).diff(dayjs(a.createdAt))) || []
    );

    return () => {
      setOptions([]);
    };
  }, [data]);

  return (
    <div className="grid gap-2">
      <div className="flex justify-between">
        <div>
          {addable && (
            <Button
              color="primary"
              variant="outlined"
              onClick={() => {
                setOpenCreate(true);
              }}
              icon={<PlusCircleOutlined />}
            >
              Add option
            </Button>
          )}
        </div>
      </div>

      <Table
        rowKey={"id"}
        dataSource={options}
        columns={columns}
        onRow={(record) => {
          return {
            onClick: () => {
              if (!editable) {
                return;
              }
              setSelectedOption({
                ...record,
                product,
              });
            },
          };
        }}
      />

      <CreateProductOptionModal
        product={product as IProduct}
        open={openCreate || !!selectedOption}
        data={selectedOption}
        onClose={() => {
          setOpenCreate(false);
          setSelectedOption(undefined);
        }}
        onSuccess={(value) => {
          setOpenCreate(false);
          setOptions((prev) => {
            if ((value as Partial<IProductOption>[])?.length) {
              const tempValue: Partial<IProductOption>[] = cloneDeep(
                value as Partial<IProductOption>[]
              );
              const newOptionIds = tempValue?.map((item) => item?.id);
              const temp = prev?.filter(
                (item) => !newOptionIds?.includes(item?.id)
              );

              temp.push(...tempValue);
              return temp;
            }

            const temp = prev?.filter(
              (item) => item?.id !== (value as Partial<IProductOption>)?.id
            );

            temp.unshift(value as Partial<IProductOption>);
            return [...temp];
          });
        }}
      />
    </div>
  );
};

export default ProductOptionsTable;
