import { getUserProfile } from "@/services/auth/auth.api";
import { CurrentUserState } from "@/services/user/user.state";
import { IUser } from "@/services/user/user.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useSetRecoilState } from "recoil";

type Props = Partial<QueryType<IUser>>;

export const useGetProfileQuery = (props?: Props) => {
  const setCurrentUserState = useSetRecoilState(CurrentUserState);
  const data = useQuery({
    ...props,
    queryKey: ["user-profile"],
    queryFn: getUserProfile,
  });

  useEffect(() => {
    if (!data?.data) {
      return;
    }

    setCurrentUserState(data?.data);
  }, [data?.data, setCurrentUserState]);

  return data;
};
