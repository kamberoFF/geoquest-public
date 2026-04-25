import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgNer = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 600" {...props}>
    <Path fill="#0DB02B" d="M0 0h700v600H0z" />
    <Path fill="#FFF" d="M0 0h700v400H0z" />
    <Path fill="#e05206" d="M0 0h700v200H0z" />
    <Circle cx={350} cy={300} r={85} fill="#e05206" />
  </Svg>
);
export default SvgNer;
