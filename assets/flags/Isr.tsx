import * as React from "react";
import Svg, { Defs, Path, Use } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: desc */
import type { SvgProps } from "react-native-svg";
const SvgIsr = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 220 160"
    {...props}
  >
    <Defs>
      <Path
        id="isr_svg__a"
        fillOpacity={0}
        stroke="#0038b8"
        strokeWidth={5.5}
        d="m0-29.141-25.237 43.712h50.474z"
      />
    </Defs>
    <Path fill="#fff" d="M0 0h220v160H0z" />
    <Path fill="#0038b8" d="M0 15h220v25H0zM0 120h220v25H0z" />
    <Use xlinkHref="#isr_svg__a" transform="translate(110 80)" />
    <Use xlinkHref="#isr_svg__a" transform="rotate(180 55 40)" />
  </Svg>
);
export default SvgIsr;
