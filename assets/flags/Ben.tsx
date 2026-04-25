import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBen = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 10" {...props}>
    <Path fill="#fcd116" d="M0 0h15v10H0z" />
    <Path fill="#e8112d" d="M0 5h15v5H0z" />
    <Path fill="#008751" d="M0 0h6v10H0z" />
  </Svg>
);
export default SvgBen;
