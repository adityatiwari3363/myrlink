import { ProductPage, productMetadata } from "@/components/ProductPage";
export const generateMetadata = () => productMetadata("ip-cctv");
export default function Page() {
  return <ProductPage slug="ip-cctv" />;
}
