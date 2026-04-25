import * as React from "react";
import Svg, { Path } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: desc */
import type { SvgProps } from "react-native-svg";
const SvgGrc = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 27 18" {...props}>
    <Path fill="#0d5eaf" d="M0 0h27v18H0z" />
    <Path
      fill="none"
      stroke="#fff"
      strokeWidth={2}
      d="M5 0v11M0 5h10m0-2h17M10 7h17M0 11h27M0 15h27"
    />
  </Svg>
);
export default SvgGrc;
