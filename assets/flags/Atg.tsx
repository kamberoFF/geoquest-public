import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgAtg = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 138 92"
    {...props}
  >
    <Path fill="#fff" d="M0 0h138v92H0z" />
    <Path d="M0 0h138v36H0z" />
    <G transform="translate(69 36)">
      <G id="atg_svg__b">
        <Path id="atg_svg__a" fill="#fcd116" d="M-30 0 0-5.742V5.742z" />
        <Use xlinkHref="#atg_svg__a" transform="rotate(22.5)" />
        <Use xlinkHref="#atg_svg__a" transform="rotate(45)" />
      </G>
      <Use xlinkHref="#atg_svg__b" transform="rotate(67.5)" />
      <Use xlinkHref="#atg_svg__b" transform="rotate(135)" />
    </G>
    <Path fill="#0072c6" d="M0 36h138v20H0z" />
    <Path fill="#ce1126" d="M0 0v92h138V0L69 92z" />
  </Svg>
);
export default SvgAtg;
