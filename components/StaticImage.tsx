import { getImageProps, type ImageProps } from "next/image";
// Keep Next's image attributes while avoiding inline styles under the nonce CSP.
// Assets are selected by the calling components from fixed local paths.
export function StaticImage(props: ImageProps) {
  const { style: generatedStyle, ...imageProps } = getImageProps(props).props;
  void generatedStyle;
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...imageProps} alt={imageProps.alt} />;
}
