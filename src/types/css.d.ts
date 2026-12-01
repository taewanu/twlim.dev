export type CustomPropertyValue = string | number | undefined;

declare module "react" {
  interface CSSProperties {
    [property: `--${string}`]: CustomPropertyValue;
  }
}
