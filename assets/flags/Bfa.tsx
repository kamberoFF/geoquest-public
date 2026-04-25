import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBfa = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 900 600"
    {...props}
  >
    <Path fill="#009e49" d="M0 0h900v600H0z" />
    <Path fill="#ef2b2d" d="M0 0h900v300H0z" />
    <G fill="#fcd116" transform="translate(450 300)">
      <G id="bfa_svg__b">
        <Path id="bfa_svg__a" d="M0-100V0h50" transform="rotate(18 0 -100)" />
        <Use xlinkHref="#bfa_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#bfa_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#bfa_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#bfa_svg__b" transform="rotate(216)" />
      <Use xlinkHref="#bfa_svg__b" transform="rotate(288)" />
    </G>
  </Svg>
);
export default SvgBfa;
