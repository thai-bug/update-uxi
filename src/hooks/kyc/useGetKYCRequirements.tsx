import { getKYCRequirements } from "@/services/kyc/kyc.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";
import { useRecoilValue } from "recoil";

type Props = Partial<QueryType<any>>;

export const useGetKYCRequirements = (props?: Props) => {
  const store = useRecoilValue(CurrentStoreState);

  return useQuery({
    ...props,
    queryKey: ["kyc-requirement", store?.id],
    queryFn: () => getKYCRequirements(store?.id as string),
  });
};
