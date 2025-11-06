import { IProduct } from "@/services/sale/product/product.type";
import { Image, Typography } from "antd";
import { FC } from "react";

interface ProductImagesProps {
  data?: IProduct;
}

const ProductImages: FC<ProductImagesProps> = ({ data: product }) => {
  return (
    <>
      <Typography.Text strong>Images </Typography.Text>
      <br />

      <div className="grid gap-2 my-4">
        <Typography.Text>Main images</Typography.Text>
        {product?.image && (
          <Image
            className="rounded-full"
            src={product?.image}
            height={100}
            width={100}
          />
        )}
      </div>

      <div className="grid gap-2 my-4">
        <Typography.Text>Sub images</Typography.Text>

        <div className="flex gap-4">
          {product?.images?.map((image, id) => (
            <Image
              key={id}
              className="rounded-full"
              src={image?.url}
              height={100}
              width={100}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default ProductImages;
