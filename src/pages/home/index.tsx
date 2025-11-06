import { useGetStoresQuery } from "@/hooks/store";
import { PlusCircleFilled, ReloadOutlined } from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Button, Input, List, message, Space, Tag, Typography } from "antd";
import styles from "./Home.module.scss";
import AddStoreModal from "@/components/CreateStoreModal";
import { useState } from "react";
import { capitalize } from "lodash";

const routeApi = getRouteApi("/_authenticated/");

function HomePage() {
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const [isOpenCreateStore, setIsOpenCreateStore] = useState(false);

  const { data, isLoading, refetch } = useGetStoresQuery(
    {
      ...queries,
      limit: 5,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  return (
    <>
      <div className="h-screen grid container mx-auto">
        <div className="place-self-center sm:w-full md:w-1/2 lg:w-1/2 xl:w-1/3">
          <Space className="flex justify-end">
            <Button href="/profiles" type="dashed">
              Profile
            </Button>

            <Button
              type="primary"
              onClick={() => {
                setIsOpenCreateStore(true);
              }}
              icon={<PlusCircleFilled />}
            >
              Add store
            </Button>

            <Button href="/sign-out" type="link">
              Sign out
            </Button>
          </Space>
          <div className="flex gap-2 my-2">
            <Input.Search
              placeholder="Search store"
              onSearch={(value) => {
                navigate({
                  search: {
                    ...queries,
                    search: value,
                  },
                });
              }}
            />
            <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
          </div>
          <div>
            <Typography.Title level={3}>
              Stores list {isLoading ? <></> : `(${data?.total})`}
            </Typography.Title>
          </div>
          <List
            loading={isLoading}
            itemLayout="vertical"
            pagination={{
              total: data?.total,
              pageSize: 5,
              current: queries.page || 1,
              onChange(page) {
                navigate({
                  search: {
                    ...queries,
                    page: page,
                    limit: page,
                  },
                });
              },
            }}
            dataSource={data?.data || []}
            renderItem={(item) => (
              <List.Item
                // className="border-2 rounded my-2"
                className={styles.countries_item}
                key={item.id}
                // extra={
                //   <div className="flex items-center justify-end">
                //     <div className="text-center p-1">
                //       <Button
                //         href={`${item?.baseURL}`}
                //         target="_blank"
                //         icon={<EyeOutlined />}
                //       />
                //     </div>
                //     <div></div>
                //   </div>
                // }
              >
                <Link to={`/${item?.slug}`}>
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                      <Tag color="blue">{capitalize(item?.businessType)}</Tag>
                      <Typography.Link>{item.name}</Typography.Link>
                    </div>
                  </div>
                </Link>
              </List.Item>
            )}
          />
        </div>
      </div>

      <AddStoreModal
        open={isOpenCreateStore}
        onClose={() => setIsOpenCreateStore(false)}
        onSuccess={() => {
          setIsOpenCreateStore(false);
          message.success("Create store successfully");
          refetch();
        }}
      />
    </>
  );
}

export default HomePage;
