import { ProductForm } from "../product-form";
import { emptyProduct, formOptions } from "../data";

export default async function NewProduct() {
  const o = await formOptions();
  return (
    <div>
      <h1 className="font-display text-3xl mb-4">New product</h1>
      <ProductForm p={emptyProduct} {...o} />
    </div>
  );
}
