import { getStore } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { IStore } from "@/services/store/store.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useSetRecoilState } from "recoil";

type Props = Partial<QueryType<IStore>>;

export const useGetStoreDetailQuery = (id: string, props?: Props) => {
  const setCurrentStore = useSetRecoilState(CurrentStoreState);
  const data = useQuery({
    ...props,
    queryKey: ["store-detail", id],
    queryFn: () => getStore(id),
  });

  useEffect(() => {
    if (data.data) {
      setCurrentStore(data.data);
    }
  }, [data.data, setCurrentStore]);

  return data;
};
