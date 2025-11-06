import { useEffect, useRef, useState } from "react";
import { Canvas as FabricCanvas, FabricImage, Path } from "fabric";
import { rectToPath } from "@/utils/svg";
import { round } from "lodash";
import { Link } from "@tanstack/react-router";

interface EditorCanvasProps {
  templateURL?: string;
  selectedView: any;
  onCanvasReady: (canvas: FabricCanvas) => void;
  onImageMoved: (data: any) => void;
  onImageRemoved: () => void;
}

export const EditorCanvas = ({
  templateURL,
  selectedView,
  onCanvasReady,
  onImageMoved,
  onImageRemoved,
}: EditorCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<FabricCanvas | null>(null);
  const [safePath, setSafePath] = useState<Path | null>(null);
  const [_sizeOfSvg, setSetSizeOfSvg] = useState<any>(null);

  useEffect(() => {
    if (!canvasRef.current || !templateURL) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      backgroundColor: "gray",
    });

    fabricCanvasRef.current = canvas;

    // Load SVG from URL and add as background
    fetch(templateURL)
      .then((res) => res.text())
      .then((svgText) => {
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgText, "image/svg+xml");
        const svgEl = svgDoc.documentElement;
        const viewBoxOfSvg = svgEl.getAttribute("viewBox");
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const [_x, _y, width, height] = viewBoxOfSvg?.split(" ") || [];
        let printifyWidth = +(svgEl.getAttribute("printify:width") || 0);
        let printifyHeight = +(svgEl.getAttribute("printify:height") || 0);
        if (printifyHeight < 300) {
          printifyHeight = printifyHeight * 3;
        }

        if (printifyWidth < 300) {
          printifyWidth = printifyWidth * 3;
        }

        setSetSizeOfSvg({
          width: printifyWidth,
          height: printifyHeight,
        });

        canvas.setHeight(printifyHeight);
        canvas.setWidth(printifyWidth);

        svgDoc.documentElement.setAttribute("width", printifyWidth?.toString());
        svgDoc.documentElement.setAttribute(
          "height",
          printifyHeight?.toString()
        );

        // Get the safe path data before removing it
        let pathElement = svgDoc.querySelector("#safe") as SVGPathElement;
        let pathData = "";

        if (pathElement) {
          pathElement.id = "placeholder";
        } else if (!pathElement) {
          pathElement = svgDoc.querySelector(
            "#placeholder_front"
          ) as SVGPathElement;

          const subPathElement = svgDoc.querySelector(
            "#_front-path"
          ) as SVGRectElement;

          if (subPathElement) {
            const parentOfPathElement = pathElement.parentElement;
            pathElement.remove();

            const translateOfParent =
              parentOfPathElement?.getAttribute("transform");

            if (translateOfParent?.startsWith("translate")) {
              subPathElement.setAttribute("transform", translateOfParent);
            }

            subPathElement.setAttribute("stroke", "#000");
            subPathElement.setAttribute("stroke-width", "2.8");
            subPathElement.setAttribute("fill", "none");
            subPathElement.setAttribute(
              "stroke-dasharray",
              "5.5819374999999996mm, 5.5819374999999996mm"
            );

            parentOfPathElement?.append(subPathElement);
            parentOfPathElement?.removeAttribute("transform");
            // pathElement = subPathElement;

            pathData = rectToPath(subPathElement as SVGRectElement, {
              scaleOfX: printifyWidth / +(width || 1),
              scaleOfY: printifyHeight / +(height || 1),
            });
          }
        }

        switch (pathElement?.tagName) {
          case "rect":
            pathData = rectToPath(pathElement as SVGRectElement);

            break;
        }

        if (pathElement && !pathData) {
          pathData = pathElement.getAttribute("d") || "";
        }

        const serializer = new XMLSerializer();
        const modifiedSvgText = serializer.serializeToString(svgDoc);

        const svgBlob = new Blob([modifiedSvgText], { type: "image/svg+xml" });
        const url = URL.createObjectURL(svgBlob);

        // Add modified SVG as background
        FabricImage.fromURL(url).then((img) => {
          img.set({
            selectable: false,
            evented: false,
          });
          // img.scaleToWidth(600);
          canvas.add(img);
          canvas.sendObjectToBack(img);
          canvas.renderAll();
        });

        if (pathData) {
          const clipPath = new Path(pathData, {
            fill: "transparent",
            stroke: "transparent",
            selectable: false,
            evented: false,
            absolutePositioned: true,
          });

          setSafePath(clipPath);
        }

        onCanvasReady(canvas);
      });

    return () => {
      canvas.dispose();
    };
  }, [templateURL, selectedView?.height, selectedView?.width, onCanvasReady]);

  useEffect(() => {
    const uploadedImage = selectedView?.uploadedImage;

    if (!fabricCanvasRef.current || !uploadedImage?.preview_url || !safePath)
      return;

    const canvas = fabricCanvasRef.current;

    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length) {
      return;
    }

    const canvasHeight = round(canvas.getHeight());
    const canvasWidth = round(canvas.getWidth());

    FabricImage.fromURL(uploadedImage?.preview_url).then((img) => {
      const clipPathData = (safePath as any).path;
      const imageClipPath = new Path(clipPathData, {
        absolutePositioned: true,
      });

      const imageProperties: any = {
        left: uploadedImage?.x || canvasHeight / 2,
        top: uploadedImage?.y || canvasWidth / 2,
        clipPath: imageClipPath,
        lockScalingFlip: true,
        lockUniScaling: false,
      };

      if (uploadedImage?.scale) {
        imageProperties.scaleX = uploadedImage?.scale?.x;
        imageProperties.scaleY = uploadedImage?.scale?.y;
      }

      img.set(imageProperties);

      // Scale image to fit within safe area while maintaining aspect ratio
      img.scaleToWidth(uploadedImage?.width / 2);

      img.setControlsVisibility({
        mtr: true,
        ml: false,
        mr: false,
        mt: false,
        mb: false,
      });

      canvas.add(img);
      canvas.setActiveObject(img);

      canvas.on("selection:cleared", () => {
        onImageRemoved?.();
      });

      canvas.on("object:modified", (e) => {
        const target = e.target;

        if (target) {
          onImageMoved({
            x: target.left,
            y: target.top,
            scaleX: target.scaleX,
            scaleY: target.scaleY,
            angle: round(target.angle, 2),
          });
        }
      });

      canvas.renderAll();
    });
  }, [safePath, selectedView?.uploadedImage?.preview_url]);

  if (!selectedView) {
    return <></>;
  }

  return (
    <div className="flex items-center justify-center bg-[hsl(var(--editor-canvas))] overflow-y-scroll rounded-lg p-8">
      <Link href={templateURL} target="_blank">
        hello
      </Link>
      <div className="shadow-2xl rounded-lg overflow-hidden ">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
};
