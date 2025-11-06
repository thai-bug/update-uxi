import { Puck, createUsePuck, type Config } from "@measured/puck";
// Puck editor UI styles
import "@measured/puck/puck.css";
// Theme component styles bundled with our puck-config
// These include Tailwind utilities compiled for the preview
// Import via Vite aliases to bypass package exports restrictions
import "puck-theme-css";
import "puck-theme-skin";
import { PuckConfig, PageEditorProvider } from "puck-config";
import {
  Button,
  Card,
  Divider,
  Dropdown,
  MenuProps,
  message,
  Spin,
  Space,
  Switch,
  Tooltip,
  Typography,
} from "antd";
import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import {
  useGetPageDetailQuery,
  useGetPagesListQuery,
  useGetTemplateDetailQuery,
} from "@/hooks/theme";
import { useGetStoreDetailQuery } from "@/hooks/store";
import CreatePageModal from "./components/CreatePageModal";
import {
  EditOutlined,
  PlusCircleOutlined,
  SaveOutlined,
  StopOutlined,
  RocketOutlined,
  DeleteOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import {
  publishTemplate,
  savePageElements,
  unpublishTemplate,
} from "@/services/sdui/template.api";
import { deletePage } from "@/services/sdui/page.api";

interface TemplateModalProps {
  data?: any;
  open?: boolean;
  onClose?: () => void;
}

interface IPage {
  code: string;
  entity_id: string;
  template_id: string;
  name: string;
  url: string;
  elements: any[]; // You can replace `any` with a more specific type if you know the structure
  deleted: boolean;
  _id: string;
  created_at: string; // Could also be `Date` if you’ll parse it
  modified_at: string; // Could also be `Date`
}

const routeApi = getRouteApi(
  "/_authenticated/$slug/online-store/themes/$code/editor/"
);

const ThemeEditorPage: FC<TemplateModalProps> = () => {
  const { slug, code } = routeApi.useParams();

  const editorRef = useRef<any>(null);

  const usePuck = createUsePuck();

  const [currentPage, setCurrentPage] = useState<IPage>();
  const [isOpen, setIsOpen] = useState(false);
  const [editedPage, setEditedPage] = useState<IPage>();
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>();
  const [isDirty, setIsDirty] = useState(false);
  const previousSerializedRef = useRef<string | undefined>();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: template,
    isLoading: isLoadingTemplate,
    isFetching: isFetchingTemplate,
    isRefetching: isRefetchingTemplate,
    refetch: refetchTemplate,
  } = useGetTemplateDetailQuery(
    code,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && !!code,
    }
  );

  const isLoadingTheme = useMemo(() => {
    return isLoadingTemplate || isFetchingTemplate || isRefetchingTemplate;
  }, [isFetchingTemplate, isLoadingTemplate, isRefetchingTemplate]);

  const { data: pages, refetch: refetchPages } = useGetPagesListQuery(
    {
      templateCode: template?.code,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!template?.code,
    }
  );

  const {
    data: pageDetail,
    isLoading: isLoadingPage,
    isFetching: isFetchingPage,
    isRefetching: isRefetchingPage,
    refetch: refetchPageDetail,
  } = useGetPageDetailQuery(
    currentPage?.code as string,
    {
      templateCode: template?.code,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!currentPage?.code,
    }
  );

  const isLoadingCurrentPage = useMemo(() => {
    return isLoadingPage || isFetchingPage || isRefetchingPage;
  }, [isFetchingPage, isLoadingPage, isRefetchingPage]);

  const savePageElementsMutation = useMutation({
    mutationFn: savePageElements,
    onError: (error: any) => {
      refetchPageDetail();
      message.error(error?.response?.data?.message || "Save page failed");
    },
  });

  const publishTemplateMutation = useMutation({
    mutationFn: publishTemplate,
    onSuccess: () => {
      refetchTemplate();
      message.success("Publish theme successfully");
    },
    onError: (error: any) => {
      refetchPageDetail();
      message.error(error?.response?.data?.message || "Publish theme failed");
    },
  });

  const unpublishTemplateMutation = useMutation({
    mutationFn: unpublishTemplate,
    onSuccess: () => {
      refetchTemplate();
      message.success("Unpublish theme successfully");
    },
    onError: (error: any) => {
      refetchPageDetail();
      message.error(error?.response?.data?.message || "Unpublish theme failed");
    },
  });

  const deletePageMutation = useMutation({
    mutationFn: deletePage,
    onSuccess: () => {
      refetchPages();
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Delete page failed");
    },
  });

  const [editMode, setEditMode] = useState<"update" | "create">();

  const onClose = useCallback(() => {
    setIsOpen(false);
    setEditMode(undefined);
  }, []);

  const onClickEdit = useCallback((page: IPage) => {
    setEditMode("update");
    setIsOpen(true);
    setEditedPage(page);
  }, []);

  const pageMenuItems = useMemo(() => {
    const inits: MenuProps["items"] = (pages || [])?.map((page: any) => ({
      key: page?.code,
      label: page?.name,
      extra: (
        <>
          <Button
            size="middle"
            onClick={(e) => {
              e.stopPropagation();
              onClickEdit(page);
            }}
            icon={<EditOutlined />}
            type="text"
          />

          <Button
            size="middle"
            onClick={(e) => {
              e.stopPropagation();
              deletePageMutation.mutate({
                code: page?.code,
                options: {
                  storeId: store?.id,
                },
              });
            }}
            icon={<DeleteOutlined />}
            danger
            type="text"
          />
        </>
      ),
      onClick: () => {
        setCurrentPage(page);
      },
    }));

    inits?.push({
      type: "divider",
    });

    inits?.push({
      key: "new",
      label: "New Page",
      icon: <PlusCircleOutlined />,
      onClick: (e) => {
        e.domEvent.stopPropagation();
        setEditMode("create");
        setIsOpen(true);
      },
    });

    return inits;
  }, [deletePageMutation, onClickEdit, pages, store?.id]);

  // Warn before leaving when there are unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "You have unsaved changes.";
      return e.returnValue;
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Listen to puck data changes for autosave
  useEffect(() => {
    const listener = (e: Event) => {
      // custom event fired from headerActions
      const detail = (e as CustomEvent<string>).detail;
      if (!detail) return;
      const prev = previousSerializedRef.current;
      if (detail !== prev) {
        setIsDirty(true);
        previousSerializedRef.current = detail;
        if (autoSaveEnabled && currentPage?.code) {
          setSaveStatus("saving");
          const payload = JSON.parse(detail || "{}");
          savePageElementsMutation.mutate(
            {
              payload,
              code: currentPage?.code,
              options: {
                storeId: store?.id,
                templateCode: template?.code,
              },
            },
            {
              onSuccess: () => {
                setIsDirty(false);
                setSaveStatus("saved");
                setLastSavedAt(new Date().toLocaleTimeString());
              },
              onError: () => setSaveStatus("error"),
            }
          );
        }
      }
    };
    window.addEventListener("puck:data:changed", listener as EventListener);
    return () =>
      window.removeEventListener(
        "puck:data:changed",
        listener as EventListener
      );
  }, [
    autoSaveEnabled,
    currentPage?.code,
    savePageElementsMutation,
    store?.id,
    template?.code,
  ]);

  useEffect(() => {
    if (!pages?.length) {
      return;
    }

    // setCurrentPage(pages?.[0]);
  }, [pages]);

  // Track baseline data and reset dirty when page changes
  useEffect(() => {
    previousSerializedRef.current = JSON.stringify(pageDetail?.elements || {});
    setIsDirty(false);
    setSaveStatus("idle");
  }, [pageDetail?.elements]);

  // Ctrl/Cmd + S to trigger manual save
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        editorRef.current?.click();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <Card
        title={`Theme Editor ${template?.name || ""}`}
        loading={isLoadingTemplate}
        extra={
          <div className="flex gap-2 justify-between items-center">
            {template?.published && (
              <Button
                icon={<StopOutlined />}
                danger
                color="red"
                variant="outlined"
                loading={unpublishTemplateMutation.isPending}
                onClick={() => {
                  unpublishTemplateMutation.mutate({
                    code: template.code,
                    payload: {},
                    options: {
                      storeId: store?.id,
                    },
                  });
                }}
              >
                Unpublish theme
              </Button>
            )}

            {!template?.published && (
              <Button
                icon={<RocketOutlined />}
                color="green"
                variant="outlined"
                loading={publishTemplateMutation.isPending}
                onClick={() => {
                  publishTemplateMutation.mutate({
                    code: template.code,
                    payload: {},
                    options: {
                      storeId: store?.id,
                    },
                  });
                }}
              >
                Publish theme
              </Button>
            )}
          </div>
        }
      >
        <div className="w-full h-full">
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <Space wrap>
              <Dropdown menu={{ items: pageMenuItems }} trigger={["click"]}>
                {/* rc-dropdown expects exactly one React element child */}
                <span>
                  <Button icon={<DownOutlined />}>
                    {currentPage?.name || "Select Page"}
                  </Button>
                </span>
              </Dropdown>

              <Tooltip title="Auto save changes">
                <span>
                  <Space size={8} align="center">
                    <Typography.Text>Auto save</Typography.Text>
                    <Switch
                      checked={autoSaveEnabled}
                      onChange={setAutoSaveEnabled}
                    />
                  </Space>
                </span>
              </Tooltip>

              <Typography.Text
                type={saveStatus === "error" ? "danger" : undefined}
              >
                {saveStatus === "saving"
                  ? "Saving…"
                  : saveStatus === "saved"
                  ? `Saved ${lastSavedAt ? `at ${lastSavedAt}` : ""}`
                  : isDirty
                  ? "Unsaved changes"
                  : ""}
              </Typography.Text>
            </Space>
          </div>
          <Divider className="my-3" />

          <div className="flex-1 px-2">
            {!isLoadingTheme &&
              pageDetail &&
              (isLoadingCurrentPage ? (
                <div className="h-full flex items-center justify-center">
                  <Spin />
                </div>
              ) : (
                <PageEditorProvider
                  http={{
                    // Use the same API as Categories List page
                    baseURL:
                      (import.meta.env.VITE_MERCHANT_ADMIN_API_URL as
                        | string
                        | undefined) || window.location.origin,
                  }}
                >
                  <Puck
                    key={currentPage?.code}
                    config={PuckConfig as unknown as Config}
                    data={pageDetail?.elements || {}}
                    headerTitle={currentPage?.name}
                    // Render preview in the same document to inherit app + theme CSS
                    iframe={{ enabled: false }}
                    overrides={{
                      headerActions: () => {
                        // eslint-disable-next-line react-hooks/rules-of-hooks
                        const appState = usePuck((s: any) => s.appState);
                        // Notify outer shell about data changes for autosave
                        // eslint-disable-next-line react-hooks/rules-of-hooks
                        useEffect(() => {
                          const dataStr = JSON.stringify(appState?.data || {});
                          const event = new CustomEvent("puck:data:changed", {
                            detail: dataStr,
                          });
                          window.dispatchEvent(event);
                        }, [appState?.data]);

                        return (
                          <div>
                            <Button
                              ref={editorRef}
                              type="primary"
                              icon={<SaveOutlined />}
                              size="middle"
                              loading={savePageElementsMutation.isPending}
                              onClick={() => {
                                savePageElementsMutation.mutate({
                                  payload: appState?.data,
                                  code: currentPage?.code as string,
                                  options: {
                                    storeId: store?.id,
                                    templateCode: template?.code,
                                  },
                                });
                              }}
                            >
                              Save
                            </Button>
                          </div>
                        );
                      },
                    }}
                    metadata={{
                      storeId: store?.id,
                      entityId: store?.id,
                    }}
                  />
                </PageEditorProvider>
              ))}
          </div>
        </div>
      </Card>

      <CreatePageModal
        open={isOpen}
        page={editedPage}
        onClose={onClose}
        editMode={editMode}
        templateCode={template?.code}
        onSuccess={(e) => {
          refetchPages();
          setEditMode(undefined);
          setIsOpen(false);
          if (e) {
            setCurrentPage(e);
          }
        }}
      />
    </>
  );
};

export default ThemeEditorPage;
