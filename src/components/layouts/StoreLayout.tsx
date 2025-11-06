import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CaretRightOutlined,
  LogoutOutlined,
  PlusCircleOutlined,
  UserSwitchOutlined,
  MenuOutlined,
  StepBackwardOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import {
  Avatar,
  Breadcrumb,
  Button,
  Card,
  Dropdown,
  Input,
  Layout,
  Menu,
  message,
  Pagination,
  Spin,
  theme,
} from "antd";
import { Link, useMatch, useRouter } from "@tanstack/react-router";
import { useMenu } from "@/hooks/useMenu";
import { useRecoilState, useRecoilValue } from "recoil";
import {
  CollapseStates,
  OpenKeysStates,
  SelectedMenuKeyStates,
} from "@/states/menu.state";
const { Header, Sider, Content } = Layout;
import type { MenuProps } from "antd";
import { RoutesState } from "@/states/route.state";
import { clone, flatMapDeep, uniq } from "lodash";
import { useGetStoreDetailQuery, useGetStoresQuery } from "@/hooks/store";
import AuthLayout from "./AuthLayout";
import Notifications from "./components/Notifications";
import { useWindowSize } from "usehooks-ts";
import classNames from "classnames";
import { StoreLayoutState } from "@/states/store-layout.state";
import { BUSINESS_TYPE } from "@/utils/enums";
import { socket } from "@/client/socket";
import CreateStoreModal from "../CreateStoreModal";

interface StoreLayoutProps {
  children?: React.ReactNode;
  slug: string;
}

const StoreLayout: React.FC<StoreLayoutProps> = ({ children, slug }) => {
  const router = useRouter();
  const pageEditor = useRecoilValue(StoreLayoutState);

  useMatch({ strict: true, from: "/_authenticated/$slug" });

  const socketRef = useRef<any>(null);

  const [isOpen, setIsOpen] = React.useState(false);
  const routePaths = useRecoilValue(RoutesState);

  const isHiddenSidebar = useMemo(() => {
    return !pageEditor;
  }, [pageEditor]);

  const [storeQueries, setStoreQueries] = useState({
    page: 1,
    limit: 10,
  });

  const { width } = useWindowSize({
    debounceDelay: 100,
  });

  const {
    isLoading,
    data: store,
    refetch: refetchStore,
  } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const currentPath = useMemo(() => {
    return router.latestLocation.pathname;
  }, [router.latestLocation.pathname]);

  const { MENU_PATHS } = useMenu({
    slug,
  });

  const [collapsed, setCollapsed] = useRecoilState(CollapseStates);
  const [openKeys, setOpenKeys] = useRecoilState(OpenKeysStates);
  const [selectedKey, setSelectedKey] = useRecoilState(SelectedMenuKeyStates);

  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const [isOpenCreateStore, setIsOpenCreateStore] = useState(false);

  const flattenMenu = useCallback((paths: any) => {
    const result: any[] = flatMapDeep(paths, (item) => {
      if (item.items?.length) {
        if (!item?.openKeys) {
          item.openKeys = [];
        }
        item?.openKeys?.push(item.itemKey);

        return flattenMenu(
          item.items?.map((i: any) => ({
            ...i,
            openKeys: clone(item?.openKeys || []),
          }))
        );
      } else if (item.path) {
        return [
          {
            ...item,
            openKeys: clone(item?.openKeys || []),
            activeKey: item?.itemKey,
          },
        ];
      }

      return [];
    });

    return result;
  }, []);

  const flattenMenuPaths = useMemo(() => {
    return flattenMenu(MENU_PATHS);
  }, [MENU_PATHS, flattenMenu]);

  const returnSubItems = useCallback((item: any) => {
    return item?.items?.map((subItem: any) => {
      if (subItem?.items?.length) {
        return {
          key: subItem?.itemKey,
          label: <Link to={subItem?.path}>{subItem?.text}</Link>,
          children: returnSubItems(subItem),
        };
      }
      return {
        key: subItem?.itemKey,
        label: <Link to={subItem?.path}>{subItem?.text}</Link>,
      };
    });
  }, []);

  const { data: stores } = useGetStoresQuery(
    {
      ...storeQueries,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const storeItemsList: MenuProps["items"] = useMemo(() => {
    const storesList: any[] = [];

    storesList.push({
      label: (
        <Input.Search
          placeholder="Search store"
          onSearch={(e, evt) => {
            evt?.stopPropagation();
            evt?.preventDefault();
            setStoreQueries((prev) => ({
              ...prev,
              page: 1,
              limit: 10,
              search: e,
            }));
          }}
          onFocus={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
        />
      ),
    });

    stores?.data?.forEach((store) => {
      storesList.push({
        label: (
          <div className="text-left">
            <Link
              to={`/${store?.slug}`}
              replace={true}
              className="w-full inline-block"
            >
              <Button color="default" variant="link">
                {store?.name}
              </Button>
            </Link>
          </div>
        ),
        key: store?.id,
      });
    });

    storesList?.push({
      type: "divider",
    });

    storesList.push({
      label: (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          <Pagination
            size="small"
            total={stores?.total}
            pageSize={storeQueries.limit}
            current={storeQueries.page}
            showSizeChanger={false}
            onChange={(page, pageSize) => {
              setStoreQueries((prev) => ({
                ...prev,
                page,
                limit: pageSize,
              }));
            }}
          />
        </div>
      ),
    });

    storesList?.push({
      label: (
        <Link to={"/"}>
          <Button
            color="default"
            variant="link"
            type="primary"
            icon={<PlusCircleOutlined />}
          >
            Add store
          </Button>
        </Link>
      ),
      key: "all-stores",
    });

    return storesList;
  }, [storeQueries.limit, storeQueries.page, stores?.data, stores?.total]);

  const onClick: MenuProps["onClick"] = useCallback((e: any) => {
    e?.domEvent?.stopPropagation();
    e.domEvent?.preventDefault();
  }, []);

  useEffect(() => {
    if (
      ![BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.RESTAURANT].includes(
        store?.businessType as BUSINESS_TYPE
      )
    ) {
      return;
    }

    if (store?.setting?.kycStatus === "VERIFIED") {
      return;
    }

    if (!socketRef.current) {
      socketRef.current = socket({ channel: store?.id });

      socketRef.current.on(`store.kyc.verified.event`, () => {
        message.info("Store kyc verified");

        refetchStore();
      });

      socketRef.current.on(`store.kyc.rejected.event`, () => {
        message.warning("Store kyc rejected");

        refetchStore();
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [refetchStore, store?.businessType, store?.id, store?.setting?.kycStatus]);

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      window.location.href = "/sign-in";
    }
  }, []);

  useEffect(() => {
    if (collapsed) {
      setOpenKeys(() => []);
      return;
    }

    const matchedPathInMenu = flattenMenuPaths?.find((item) => {
      return currentPath.includes(item?.path);
    });

    if (matchedPathInMenu) {
      setOpenKeys((prev) =>
        uniq([...prev, ...(matchedPathInMenu?.openKeys || [])])
      );
      setSelectedKey(() => uniq([matchedPathInMenu?.activeKey]));
    }
  }, [
    collapsed,
    currentPath,
    setOpenKeys,
    MENU_PATHS,
    flattenMenuPaths,
    setSelectedKey,
  ]);

  useEffect(() => {
    if (width <= 768) {
      setCollapsed(true);
    }
  }, [setCollapsed, width]);

  useEffect(() => {
    if (width > 768) {
      setCollapsed(false);
    }
  }, [setCollapsed, width]);

  useEffect(() => {
    document.title = store?.name as string;
  }, [store?.name]);

  useEffect(() => {
    if (isHiddenSidebar) {
      setCollapsed(true);
      return;
    }
    setCollapsed(false);
  }, [isHiddenSidebar, setCollapsed]);

  return (
    <>
      <AuthLayout>
        <Layout style={{ minHeight: "100vh" }}>
          <Sider
            theme="light"
            collapsible
            collapsed={collapsed}
            onCollapse={(value) => setCollapsed(value)}
            className="transition-all duration-300 md:transition-none"
            style={width < 768 ? { marginLeft: isOpen ? "0px" : "-80px" } : {}}
          >
            <div className="demo-logo-vertical">
              <Dropdown
                trigger={["click"]}
                menu={{ items: storeItemsList, onClick }}
              >
                <span onClick={(e) => e.preventDefault()}>
                  <Card
                    hoverable
                    className="
                      [&_.epis-card-body]:h-[64px]
                      [&_.epis-card-body]:p-2 md:[&_.epis-card-body]:p-3
                    [&_.epis-card-body]:flex
                    [&_.epis-card-body]:items-center
                    [&_.epis-card-body]:justify-center
                  "
                  >
                    <div className="flex gap-2">
                      {store?.name}
                      {store?.setting?.kycStatus === "VERIFIED" && (
                        <CheckCircleFilled className="text-green-500" />
                      )}
                    </div>
                  </Card>
                </span>
              </Dropdown>
            </div>
            <Menu
              theme="light"
              onOpenChange={(openKeys) => setOpenKeys([...openKeys])}
              defaultOpenKeys={openKeys}
              openKeys={openKeys}
              selectedKeys={selectedKey}
              defaultSelectedKeys={selectedKey}
              mode="inline"
              items={MENU_PATHS?.map((item) => {
                if (typeof item.items === "function") {
                  item.items = item?.items?.();
                }

                if (item?.items?.length) {
                  return {
                    key: item.itemKey,
                    label: item.text,
                    children: returnSubItems(item),
                    icon: item.icon || <UserSwitchOutlined />,
                  };
                }

                return {
                  key: item.itemKey,
                  icon: item?.icon || <UserSwitchOutlined />,
                  label: <Link to={item.path}>{item.text}</Link>,
                };
              })}
            />
          </Sider>

          <Layout className="w-full">
            <Header
              style={{
                padding: 0,
                background: colorBgContainer,
                position: "sticky",
                top: 0,
                zIndex: 100,
                display: "flex",
                justifyContent: width >= 768 ? "flex-end" : "space-between",
                ...(currentPath.includes("setting/store-template")
                  ? { borderBottom: "1px solid #d1d5db" }
                  : {}),
              }}
            >
              {width < 768 && (
                <div
                  className="ml-4 cursor-pointer"
                  onClick={() => setIsOpen((prev) => !prev)}
                >
                  {isOpen ? (
                    <StepBackwardOutlined style={{ fontSize: "20px" }} />
                  ) : (
                    <MenuOutlined style={{ fontSize: "18px" }} />
                  )}
                </div>
              )}

              <div className="flex justify-end items-center h-full px-3 gap-2">
                <Notifications storeSlug={store?.slug} />
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: "sign-out",
                        label: <Link to="/sign-out">Sign out</Link>,
                        icon: <LogoutOutlined />,
                        danger: true,
                      },
                    ],
                  }}
                  trigger={["click"]}
                >
                  <span>
                    <Avatar size={"large"} className="cursor-pointer">
                      {/* {(
                  data?.firstName ||
                  data?.lastName ||
                  data?.username ||
                  data?.email
                )?.at(0)} */}
                    </Avatar>
                  </span>
                </Dropdown>
              </div>
            </Header>

            <Content
              className={classNames(
                { "mx-auto container": !isHiddenSidebar },
                {
                  "bg-white": isHiddenSidebar,
                },
                " p-2 md:p-5 3xl:px-0"
              )}
            >
              {isLoading && <Spin />}
              {!isLoading && (
                <>
                  <div
                    className={classNames({
                      "my-2": !isHiddenSidebar,
                    })}
                  >
                    <Breadcrumb
                      items={routePaths?.map((item) => {
                        return {
                          title: item.name,
                          href: item?.path,
                        };
                      })}
                      separator={<CaretRightOutlined />}
                    />
                  </div>
                  {children}
                </>
              )}
            </Content>
          </Layout>
        </Layout>
      </AuthLayout>

      <CreateStoreModal
        open={isOpenCreateStore}
        onClose={() => setIsOpenCreateStore(false)}
        onSuccess={() => {
          setIsOpenCreateStore(false);
          message.success("Create store successfully");
          refetchStore();
        }}
      />
    </>
  );
};

export default StoreLayout;
