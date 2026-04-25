import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMrt = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 2000" {...props}>
    <Path fill="#d01c1f" d="M0 0h3000v2000H0z" />
    <Path fill="#00a95c" d="M0 400h3000v1200H0z" />
    <Path
      fill="gold"
      d="M1299 744h153l48-144 48 144h153l-126 92 51 146-126-90-126 90 51-146zm-549-74a760.093 628 0 0 0 1500 0 750 730 0 0 1-1500 0"
    />
  </Svg>
);
export default SvgMrt;
