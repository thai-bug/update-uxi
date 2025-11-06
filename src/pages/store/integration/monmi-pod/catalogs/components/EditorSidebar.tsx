import { Layers } from "lucide-react";
import { Button, Card } from "antd";

interface EditorSidebarProps {
  variants: any[];
  selectedVariant: any;
  onSelectVariant: (variant: any) => void;
}

export const EditorSidebar = ({
  variants,
  selectedVariant,
  onSelectVariant,
}: EditorSidebarProps) => {
  // const fileInputRef = useRef<HTMLInputElement>(null);

  // const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = event.target.files?.[0];
  //   if (!file) return;

  //   if (!file.type.startsWith("image/")) {
  //     message.error("Please upload an image file");
  //     return;
  //   }

  //   const reader = new FileReader();
  //   reader.onload = (e) => {
  //     const result = e.target?.result as string;
  //     onImageUpload(result);
  //   };
  //   reader.readAsDataURL(file);
  // };

  // const selectedElement = (variants || [])?.find(
  //   (el) => el.id === selectedElementId
  // );

  return (
    <aside className="w-80 bg-gray-50 py-6 px-2 flex flex-col gap-6 overflow-y-auto border-r border-gray-200">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Design Product
        </h1>
        <p className="text-sm text-gray-600">
          Select an element and upload your design
        </p>
      </div>

      <Card
        title={
          <div className="flex items-center gap-3">
            <Layers className="h-5 w-5 text-blue-600" />
            <span className="font-semibold">Variants</span>
          </div>
        }
      >
        <div className="space-y-2">
          {(variants || []).map((variant) => {
            return (
              <Button
                key={variant.id}
                onClick={() => onSelectVariant(variant)}
                type={
                  selectedVariant?.id === variant.id ? "primary" : "default"
                }
                block
                size="large"
                className="text-left h-auto py-3 px-1"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-medium text-sm truncate w-56">
                    {variant.title}
                  </span>
                </div>
              </Button>
            );
          })}
        </div>
      </Card>

      {/* {selectedVariant && (
        <Card
          title={
            <div className="flex items-center gap-3">
              <ImageIcon className="h-5 w-5 text-blue-600" />
              <span className="font-semibold">
                Upload to {selectedVariant.title}
              </span>
            </div>
          }
        >
          <p className="text-sm text-gray-600 mb-4">
            Add your image to the print area. It will automatically clip to the
            boundaries.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            type="primary"
            block
            size="large"
            icon={<Upload className="h-4 w-4" />}
          >
            Choose Image
          </Button>
        </Card>
      )} */}

      <Card title={<span className="font-semibold">How to use</span>}>
        <ul className="text-sm text-gray-600 space-y-2">
          <li>• Select an element from the list</li>
          <li>• Upload an image for that element</li>
          <li>• Drag the image to position it</li>
          <li>• Resize using corner handles</li>
          <li>• Rotate using the top handle</li>
        </ul>
      </Card>
    </aside>
  );
};
