import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgStp = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 2800 1400"
    {...props}
  >
    <Path fill="#12ad2b" d="M0 0h2800v1400H0z" />
    <Path fill="#ffce00" d="M0 400h2800v600H0z" />
    <Path fill="#d21034" d="M0 0v1400l700-700" />
    <G id="stp_svg__d" fill="#000" transform="translate(1400 700)">
      <G id="stp_svg__b">
        <Path id="stp_svg__a" d="M0-200V0h100" transform="rotate(18 0 -200)" />
        <Use xlinkHref="#stp_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#stp_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#stp_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#stp_svg__b" transform="rotate(216)" />
      <Use xlinkHref="#stp_svg__b" transform="rotate(288)" />
    </G>
    <Use xlinkHref="#stp_svg__d" x={700} />
  </Svg>
);
export default SvgStp;
