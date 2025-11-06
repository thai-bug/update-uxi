import httpClient from "@/client/httpClient";
import { UploadOutlined } from "@ant-design/icons";
import { Button, Space, Upload, message } from "antd";
import { Canvas as FabricCanvas } from "fabric";
import { useCallback, useEffect, useRef } from "react";

interface EditorToolbarProps {
  canvas: FabricCanvas | null;
  selectedView?: any;
  onImageUpload: (imageUrl: string) => void;
}

export const EditorToolbar = ({
  canvas,
  selectedView,
  onImageUpload,
}: EditorToolbarProps) => {
  const uploadRef = useRef<any>(null);

  const handleCustomRequest = useCallback(
    async ({ file, onSuccess, onError, onProgress }: any) => {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await httpClient.post(
          "/api/v1/monmi-pod/images",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              // Add any auth headers if needed, e.g., Authorization: `Bearer ${token}`
            },
            onUploadProgress: (progressEvent: any) => {
              const percent = Math.round(
                (progressEvent.loaded * 100) / progressEvent?.total
              );
              onProgress({ percent }); // Update AntD's progress bar
            },
          }
        );

        // Handle success (assuming your API returns data in response.data)
        onSuccess(response.data, file);
        onImageUpload(response.data);
      } catch (error) {
        onError(error);
      }
    },
    [onImageUpload]
  );

  // const uploadImageMutation = useMutation({
  //   mutationFn: uploadMonmiImage,
  //   onSuccess: (data) => {
  //     onImageUpload(data);
  //   },
  //   onError: (e: AxiosError<{ message: string }>) => {
  //     message.error(e.response?.data?.message || "Upload image failed");
  //   },
  // });

  // const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];

  //   if (!file) return;

  //   if (!file.type.startsWith("image/")) {
  //     message.error("Please upload an image file");
  //     return;
  //   }

  //   const reader = new FileReader();
  //   reader.onload = (event) => {
  //     const imageUrl = event.target?.result as string;
  //     // onImageUpload(imageUrl);
  //     uploadImageMutation.mutate({
  //       file_name: file.name,
  //       contents: imageUrl,
  //     });
  //   };
  //   reader.readAsDataURL(file);
  // };

  const handleDownload = () => {
    if (!canvas) return;

    const dataURL = canvas.toDataURL({
      format: "png",
      quality: 1,
      multiplier: 2,
    });

    const link = document.createElement("a");
    link.download = "design.png";
    link.href = dataURL;
    link.click();

    message.success("Design downloaded successfully!");
  };

  const handleClear = () => {
    if (!canvas) return;

    const objects = canvas.getObjects();
    // Remove all objects except the background SVG and safe path
    objects.forEach((obj) => {
      if (obj.selectable !== false) {
        canvas.remove(obj);
      }
    });
    canvas.renderAll();
    message.info("Canvas cleared!");
  };

  const handleZoomIn = () => {
    if (!canvas) return;
    const zoom = canvas.getZoom();
    canvas.setZoom(zoom * 1.1);
  };

  const handleZoomOut = () => {
    if (!canvas) return;
    const zoom = canvas.getZoom();
    canvas.setZoom(zoom * 0.9);
  };

  const handleDeleteSelected = () => {
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (activeObject && activeObject.selectable) {
      canvas.remove(activeObject);
      canvas.renderAll();
      message.success("Image deleted!");
    } else {
      message.info("Please select an image first");
    }
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        const activeObjects = canvas?.getActiveObjects();
        if (!!activeObjects?.length) {
          activeObjects?.forEach((obj) => canvas?.remove(obj));
          canvas?.discardActiveObject();
          canvas?.renderAll();
        }
      }
    },
    [canvas]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="bg-[hsl(var(--editor-toolbar))] p-6 rounded-lg shadow-sm border border-border">
      <Space direction="vertical" size="large" className="w-full">
        <div>
          <Upload
            ref={uploadRef}
            accept="image/*"
            customRequest={handleCustomRequest}
            disabled={!selectedView}
            showUploadList={false}
          >
            <Button type="primary" icon={<UploadOutlined />}>
              Upload Image
            </Button>
          </Upload>
        </div>
        {/* 
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground font-medium mb-3">
            Canvas Controls
          </p>
          <Button icon={<ZoomInOutlined />} onClick={handleZoomIn} block>
            Zoom In
          </Button>
          <Button icon={<ZoomOutOutlined />} onClick={handleZoomOut} block>
            Zoom Out
          </Button>
          <Button
            icon={<DeleteOutlined />}
            onClick={handleDeleteSelected}
            block
            danger
          >
            Delete Selected
          </Button>
          <Button onClick={handleClear} block>
            Clear Canvas
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleDownload}
            type="default"
            block
          >
            Download Design
          </Button>
        </div> */}
      </Space>
    </div>
  );
};
