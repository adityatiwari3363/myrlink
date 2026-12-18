import { ProductPage, productMetadata } from "@/components/ProductPage";
export const generateMetadata = () => productMetadata("ip-pbx");
export default function Page() {
  return <ProductPage slug="ip-pbx" />;
}
