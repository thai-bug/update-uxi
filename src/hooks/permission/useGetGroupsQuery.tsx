import { getGroups } from "@/services/permission/permission.api";
import { IGroup } from "@/services/permission/permission.type";
import { useQuery } from "@tanstack/react-query";

interface IProps {
  queries: any;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
}
export const useGetGroupsQuery = ({
  queries,
  enabled = true,
  refetchOnWindowFocus = true,
}: IProps) => {
  const data = useQuery<{ data: IGroup[]; total: number }>({
    queryKey: ["groups", queries],
    queryFn: () => getGroups(queries),
    enabled,
    refetchOnWindowFocus,
  });

  return data;
};
