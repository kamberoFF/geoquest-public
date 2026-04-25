import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBgd = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 12" {...props}>
    <Path fill="#006a4e" d="M0 0h20v12H0z" />
    <Circle cx={9} cy={6} r={4} fill="#f42a41" />
  </Svg>
);
export default SvgBgd;
