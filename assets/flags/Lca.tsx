import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgLca = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" {...props}>
    <Path fill="#6cf" d="M0 0h600v300H0z" />
    <Path fill="#fff" d="m200 274 100-14 100 14L300 27z" />
    <Path d="m213.5 274 86.5-14 86.5 14L300 60z" />
    <Path fill="#fcd116" d="M200 274h200L300 150z" />
  </Svg>
);
export default SvgLca;
