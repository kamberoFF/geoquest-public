import * as React from "react";
import Svg, { Path, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGgy = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-18 -12 36 24"
    {...props}
  >
    <Path fill="#fff" d="M-18-12h36v24h-36z" />
    <Path fill="none" stroke="#e8112d" strokeWidth={6} d="M0-12v24M-18 0h36" />
    <Path id="ggy_svg__a" fill="#f9dd16" d="m-9 2 1-1h9v-2h-9l-1-1z" />
    <Use xlinkHref="#ggy_svg__a" transform="rotate(90)" />
    <Use xlinkHref="#ggy_svg__a" transform="rotate(-90)" />
    <Use xlinkHref="#ggy_svg__a" transform="rotate(180)" />
  </Svg>
);
export default SvgGgy;
