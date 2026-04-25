import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgJpn = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#fff" d="M0 0h900v600H0z" />
    <Circle cx={450} cy={300} r={180} fill="#bc002d" />
  </Svg>
);
export default SvgJpn;
