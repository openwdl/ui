/** Ambient type for static SVG imports used by Storybook examples. */
declare module "*.svg" {
  const src: string;
  export default src;
}
