import fullLogo from "../assets/full-cyan-logo-white-text.svg";

interface OpenWdlLogoProps {
  height: number;
}

/** Renders the canonical full OpenWDL lockup used by default in site chrome. */
export function OpenWdlLogo({ height }: OpenWdlLogoProps) {
  return <img src={fullLogo} alt="OpenWDL" height={height} />;
}
