import { ProductPage, productMetadata } from "@/components/ProductPage";
export const generateMetadata = () => productMetadata("invoicing-system");
export default function Page() {
  return <ProductPage slug="invoicing-system" />;
}
