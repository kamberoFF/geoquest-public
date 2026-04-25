import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCmr = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 90 60"
    {...props}
  >
    <Path fill="#007a5e" d="M0 0h30v60H0z" />
    <Path fill="#ce1126" d="M30 0h30v60H30z" />
    <Path fill="#fcd116" d="M60 0h30v60H60z" />
    <G fill="#fcd116" transform="translate(45 30)">
      <G id="cmr_svg__b">
        <Path id="cmr_svg__a" d="M0-8v8h4z" transform="rotate(18 0 -8)" />
        <Use xlinkHref="#cmr_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#cmr_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#cmr_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#cmr_svg__b" transform="rotate(216)" />
      <Use xlinkHref="#cmr_svg__b" transform="rotate(288)" />
    </G>
  </Svg>
);
export default SvgCmr;
