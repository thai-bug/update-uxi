import {
  createMonmiCraftProduct,
  deleteMonmiCraftProduct,
} from "@/services/monmi-pod/monmi-pod.api";
import { dayjs } from "@/utils/dayjs";
import { useMutation } from "@tanstack/react-query";
import { Button, Modal } from "antd";
import { FC, useCallback, useEffect, useState } from "react";
import { EditorSidebar } from "./EditorSidebar";
import { EditorToolbar } from "./EditorToolbar";
import { EditorCanvas } from "./EditorCanvas";
import { round } from "lodash";

interface PreviewProductImportModalProps {
  open?: boolean;
  data?: any;
  onClose?: () => void;
  onSuccess?: () => void;
}

const PreviewProductImportModal: FC<PreviewProductImportModalProps> = ({
  open,
  data,
  onClose,
  // onSuccess,
}) => {
  const [sampleProduct, setSampleProduct] = useState<any>(null);
  const [variants, setVariants] = useState<any>([]);
  const [selectedVariant, setSelectedVariant] = useState<any>([]);
  const [selectedView, setSelectedView] = useState<any>(null);

  const [canvas, setCanvas] = useState<any>(null);

  const handleCreateCraftProduct = useMutation({
    mutationFn: createMonmiCraftProduct,
    onSuccess: (responseData) => {
      setSampleProduct(responseData);

      const { views } = responseData;

      const variants = data?.variants;

      const mappedVariants = variants?.map((variant: any) => {
        const tempViewsOfVariants: any = [];

        views?.forEach((view: any) => {
          const file = view?.files?.find((f: any) =>
            f?.variant_ids?.includes(variant?.id)
          );

          const position = variant?.placeholders?.find(
            (p: any) => p?.position === view?.position
          );
          tempViewsOfVariants.push({
            ...position,
            id: view?.id,
            label: view?.label,
            position: view?.position,
            file,
          });
        });

        return {
          ...variant,
          views: tempViewsOfVariants,
        };
      });

      setVariants(mappedVariants);
    },
  });

  const handleDeleteCraftProduct = useMutation({
    mutationFn: deleteMonmiCraftProduct,
  });

  const handleClose = useCallback(() => {
    const confirmed = window.confirm(
      "Changes you made may not be saved. Are you sure you want to close?"
    );
    if (confirmed) {
      onClose?.();
    }
  }, [onClose]);

  const handleImageMoved = useCallback(
    (data: {
      x: number;
      y: number;
      angle?: number;
      scaleX?: number;
      scaleY?: number;
    }) => {
      if (!selectedView || !selectedVariant) {
        return;
      }

      const viewsOfSelectedVariant = selectedVariant?.views;

      const indexOfSelectedView = viewsOfSelectedVariant?.findIndex(
        (view: any) => view?.position === selectedView?.position
      );

      if (indexOfSelectedView === -1) {
        return;
      }

      if (!viewsOfSelectedVariant[indexOfSelectedView]?.uploadedImage) {
        return;
      }

      viewsOfSelectedVariant[indexOfSelectedView] = {
        ...viewsOfSelectedVariant[indexOfSelectedView],
        uploadedImage: {
          ...viewsOfSelectedVariant[indexOfSelectedView]?.uploadedImage,
          x: round(data.x),
          y: round(data.y),
          scale: {
            x: data?.scaleX,
            y: data?.scaleY,
          },
          angle: data?.angle,
        },
      };

      const indexOfSelectedVariant = variants?.findIndex(
        (variant: any) => variant?.id === selectedVariant?.id
      );

      if (indexOfSelectedVariant === -1) {
        return;
      }

      variants[indexOfSelectedVariant] = {
        ...variants[indexOfSelectedVariant],
        views: viewsOfSelectedVariant,
      };

      setVariants([...variants]);

      setSelectedVariant({
        ...selectedVariant,
        views: viewsOfSelectedVariant,
      });

      setSelectedView(viewsOfSelectedVariant[indexOfSelectedView]);
    },
    [selectedVariant, selectedView, variants]
  );

  const handleImageRemoved = useCallback(() => {
    if (!selectedView || !selectedVariant) {
      return;
    }

    const viewsOfSelectedVariant = selectedVariant?.views;

    const indexOfSelectedView = viewsOfSelectedVariant?.findIndex(
      (view: any) => view?.position === selectedView?.position
    );

    if (indexOfSelectedView === -1) {
      return;
    }

    if (!viewsOfSelectedVariant[indexOfSelectedView]?.uploadedImage) {
      return;
    }

    viewsOfSelectedVariant[indexOfSelectedView] = {
      ...viewsOfSelectedVariant[indexOfSelectedView],
      uploadedImage: null,
    };

    const indexOfSelectedVariant = variants?.findIndex(
      (variant: any) => variant?.id === selectedVariant?.id
    );

    if (indexOfSelectedVariant === -1) {
      return;
    }

    variants[indexOfSelectedVariant] = {
      ...variants[indexOfSelectedVariant],
      views: viewsOfSelectedVariant,
    };

    setVariants([...variants]);

    setSelectedVariant({
      ...selectedVariant,
      views: viewsOfSelectedVariant,
    });

    setSelectedView(viewsOfSelectedVariant[indexOfSelectedView]);
  }, [selectedVariant, selectedView, variants]);

  const handleImageUpload = useCallback(
    (uploadedImage: any) => {
      if (!selectedView || !selectedVariant) {
        return;
      }

      const viewsOfSelectedVariant = selectedVariant?.views;

      const indexOfSelectedView = viewsOfSelectedVariant?.findIndex(
        (view: any) => view?.position === selectedView?.position
      );

      if (indexOfSelectedView === -1) {
        return;
      }

      viewsOfSelectedVariant[indexOfSelectedView] = {
        ...viewsOfSelectedVariant[indexOfSelectedView],
        uploadedImage: {
          ...uploadedImage,
          uploaded: true,
          width: round(uploadedImage?.width / 2, 0),
          height: round(uploadedImage?.height / 2, 0),
        },
      };

      const indexOfSelectedVariant = variants?.findIndex(
        (variant: any) => variant?.id === selectedVariant?.id
      );

      if (indexOfSelectedVariant === -1) {
        return;
      }

      variants[indexOfSelectedVariant] = {
        ...variants[indexOfSelectedVariant],
        views: viewsOfSelectedVariant,
      };

      setVariants([...variants]);

      setSelectedVariant({
        ...selectedVariant,
        views: viewsOfSelectedVariant,
      });

      setSelectedView(viewsOfSelectedVariant[indexOfSelectedView]);
    },
    [selectedVariant, selectedView, variants]
  );

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      // Custom text is ignored by most browsers now
      event.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (!selectedVariant && variants?.length) {
      setSelectedVariant(variants?.[0]);
    }
  }, [variants, selectedVariant]);

  useEffect(() => {
    if (!selectedView && selectedVariant?.views?.length) {
      setSelectedView(selectedVariant?.views?.[0]);
    }
  }, [selectedVariant, selectedView]);

  useEffect(() => {
    if (open && !sampleProduct) {
      const variantIds = data?.variants?.map((v: any) => v?.id);
      handleCreateCraftProduct.mutate({
        title: `Craft product ${dayjs().valueOf()}`,
        blueprint_id: +data?.catalogId,
        print_provider_id: data?.printProviderId,
        variants: data?.variants?.map((item: any) => ({
          id: item?.id,
          price: round(item?.minPrice * 100, 0),
          is_enabled: true,
        })),
        print_areas: [
          {
            variant_ids: variantIds,
            placeholders: [
              {
                position: "front",
                images: [
                  {
                    id: "6901c65e4ba8c7bfc660f9d6",
                    x: 0.5,
                    y: 0.5,
                    scale: 1,
                    angle: 0,
                  },
                ],
              },
            ],
          },
        ],
      });
    }

    if (!open && !!sampleProduct) {
      handleDeleteCraftProduct.mutate(sampleProduct?.id);
      setSampleProduct(null);
      setVariants([]);
    }
  }, [
    data?.catalogId,
    data?.printProviderId,
    data?.variants,
    open,
    sampleProduct,
  ]);

  return (
    <Modal
      width="90vw"
      height={"90vh"}
      bodyProps={{
        className: "h-[90vh]",
      }}
      centered
      closeIcon={null}
      open={open}
      onCancel={handleClose}
      footer={null}
    >
      <div className="flex h-full overflow-hidden">
        <EditorSidebar
          variants={variants}
          selectedVariant={selectedVariant}
          onSelectVariant={(e) => {
            const foundVariant = variants?.find(
              (variant: any) => variant?.id === e?.id
            );
            setSelectedVariant(foundVariant);
            setSelectedView(null);
          }}
        />
        <main className="relative flex-1 flex flex-col ">
          <EditorToolbar
            selectedView={selectedView}
            onImageUpload={handleImageUpload}
            canvas={canvas}
          />
          <EditorCanvas
            templateURL={selectedView?.file?.src}
            selectedView={selectedView}
            onCanvasReady={setCanvas}
            onImageMoved={handleImageMoved}
            onImageRemoved={handleImageRemoved}
          />

          <div className="absolute flex gap-2 bottom-20 justify-center w-full">
            {selectedVariant?.views
              ?.filter((item: any) => {
                return item?.position !== "all";
              })
              ?.map((view: any) => {
                return (
                  <Button
                    type={view?.id === selectedView?.id ? "primary" : "default"}
                    onClick={() => {
                      setSelectedView(view);
                    }}
                    key={view?.id}
                  >
                    {view?.label}
                  </Button>
                );
              })}
          </div>
        </main>
      </div>
    </Modal>
  );
};

export default PreviewProductImportModal;
