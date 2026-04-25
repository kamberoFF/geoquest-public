import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMar = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#c1272d" d="M0 0h900v600H0z" />
    <Path
      fill="none"
      stroke="#006233"
      strokeWidth={14.63}
      d="m450 224.312 44.469 136.875-116.406-84.562h143.875l-116.407 84.562z"
    />
  </Svg>
);
export default SvgMar;
