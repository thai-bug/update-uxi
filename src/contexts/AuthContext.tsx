import { useGetProfileQuery } from "@/hooks/user";
import { IUser } from "@/services/user/user.type";
import { Spin } from "antd";
import React, { createContext } from "react";

interface IContextProps {
  user?: IUser;
  getUser: () => void;
}

export const AuthContext = createContext<IContextProps>({
  user: undefined,
  getUser: () => {},
});

interface IProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: IProps) {
  const { data, refetch, isLoading } = useGetProfileQuery();

  return (
    <AuthContext.Provider
      value={{
        user: data,
        getUser: refetch,
      }}
    >
      {isLoading ? (
        <div className="h-screen flex justify-center items-center">
          <Spin />
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}
