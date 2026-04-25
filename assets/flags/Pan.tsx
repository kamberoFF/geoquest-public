import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgPan = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 36 24"
    {...props}
  >
    <Path fill="#fff" d="M0 0h36v24H0z" />
    <G fill="#005293">
      <G id="pan_svg__d" transform="translate(9 6)">
        <G id="pan_svg__b">
          <Path id="pan_svg__a" d="M0-3v3h1.5z" transform="rotate(18 0 -3)" />
          <Use xlinkHref="#pan_svg__a" transform="scale(-1 1)" />
        </G>
        <Use xlinkHref="#pan_svg__b" transform="rotate(72)" />
        <Use xlinkHref="#pan_svg__b" transform="rotate(144)" />
        <Use xlinkHref="#pan_svg__b" transform="rotate(216)" />
        <Use xlinkHref="#pan_svg__b" transform="rotate(288)" />
      </G>
      <Path d="M0 12h18v12H0z" />
    </G>
    <G fill="#d21034">
      <Path d="M18 0h18v12H18z" />
      <Use xlinkHref="#pan_svg__d" x={18} y={12} />
    </G>
  </Svg>
);
export default SvgPan;
