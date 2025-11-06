import { useGetVariantsQuery } from "@/hooks/sale";
import { IVariant } from "@/services/sale/variant/variant.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { Select } from "antd";
import { FC, useState } from "react";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

interface SelectVariantProps {
  attributeId?: string;
  onChange: (variants: IVariant[]) => void;
}

const SelectVariant: FC<SelectVariantProps> = ({ attributeId, onChange }) => {
  const store = useRecoilValue(CurrentStoreState);
  const [searchVariant, setSearchVariant] = useState<string>("");
  const searchDebounceCallback = useDebounceCallback(setSearchVariant, 800);

  const { data: variants } = useGetVariantsQuery(
    {
      attributeId,
      storeId: store?.id,
      search: searchVariant,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  return (
    <Select
      className="w-full md:w-1/2"
      showSearch
      placeholder="Select a variant"
      mode="multiple"
      onChange={(_e: any, options) => {
        onChange(options as IVariant[]);
      }}
      onSearch={searchDebounceCallback}
      filterOption={(input, option) =>
        (option?.label ?? "")?.toLowerCase()?.includes(input?.toLowerCase()) ||
        (option?.value ?? "")?.toLowerCase()?.includes(input?.toLowerCase())
      }
      options={variants?.data?.map((variant: IVariant) => ({
        key: variant?.id,
        ...variant,
        label: variant?.value,
        value: variant?.id,
      }))}
    />
  );
};

export default SelectVariant;
