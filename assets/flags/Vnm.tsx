import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: desc */
import type { SvgProps } from "react-native-svg";
const SvgVnm = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-15 -10 30 20"
    {...props}
  >
    <Path fill="#da251d" d="M-20-15h40v30h-40z" />
    <G id="vnm_svg__b" transform="translate(0 -6)">
      <Path id="vnm_svg__a" fill="#ff0" d="M0 0v6h4" transform="rotate(18)" />
      <Use xlinkHref="#vnm_svg__a" transform="scale(-1 1)" />
    </G>
    <G id="vnm_svg__c" transform="rotate(72)">
      <Use xlinkHref="#vnm_svg__b" />
      <Use xlinkHref="#vnm_svg__b" transform="rotate(72)" />
    </G>
    <Use xlinkHref="#vnm_svg__c" transform="scale(-1 1)" />
  </Svg>
);
export default SvgVnm;
