import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGnb = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-2 -3 12 6"
    {...props}
  >
    <Path fill="#ce1126" d="M-2-3h4v6h-4z" />
    <Path fill="#fcd116" d="M2-3h8v3H2z" />
    <Path fill="#009e49" d="M2 0h8v3H2z" />
    <G id="gnb_svg__b">
      <Path
        id="gnb_svg__a"
        fill="#000"
        d="M0-1v1h.5"
        transform="rotate(18 0 -1)"
      />
      <Use xlinkHref="#gnb_svg__a" transform="scale(-1 1)" />
    </G>
    <Use xlinkHref="#gnb_svg__b" transform="rotate(72)" />
    <Use xlinkHref="#gnb_svg__b" transform="rotate(144)" />
    <Use xlinkHref="#gnb_svg__b" transform="rotate(216)" />
    <Use xlinkHref="#gnb_svg__b" transform="rotate(288)" />
  </Svg>
);
export default SvgGnb;
