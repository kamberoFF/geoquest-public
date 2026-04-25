import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgLao = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" {...props}>
    <Path fill="#ce1126" d="M0 0h600v400H0z" />
    <Path fill="#002868" d="M0 100h600v200H0z" />
    <Circle cx={300} cy={200} r={80} fill="#fff" />
  </Svg>
);
export default SvgLao;
