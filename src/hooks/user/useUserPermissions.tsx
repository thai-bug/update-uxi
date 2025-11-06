import { useMemo } from "react";
import { uniq } from "lodash";
import { useGetUserPermissionsQuery } from "./useGetUserPermissionsQuery";

export const useUserPermissions = () => {
  const { data, isLoading } = useGetUserPermissionsQuery();

  const isAdmin: boolean = useMemo(() => {
    return data?.role?.code === "ADMIN";
  }, [data]);

  const permissions: string[] = useMemo(() => {
    const permissions: string[] = [];

    data?.role?.permissions?.forEach((permission) => {
      permissions.push(permission?.permission?.code as string);
    });

    data?.groups?.forEach((group) => {
      group?.groupPermissions?.forEach((permission) => {
        permissions.push(permission?.permission?.code as string);
      });
    });

    data?.permissions?.forEach((permission) => {
      permissions.push(permission?.code as string);
    });

    return uniq(permissions);
  }, [data?.groups, data?.permissions, data?.role?.permissions]);

  return { isAdmin, permissions, isLoading };
};
