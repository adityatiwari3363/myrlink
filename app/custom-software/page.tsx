import { ProductPage, productMetadata } from "@/components/ProductPage";
export const generateMetadata = () => productMetadata("custom-software");
export default function Page() {
  return <ProductPage slug="custom-software" />;
}
