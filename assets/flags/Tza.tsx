import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTza = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 48" {...props}>
    <Path fill="#1eb53a" d="M0 48V0h72z" />
    <Path fill="#00a3dd" d="M0 48h72V0z" />
    <Path stroke="#fcd116" strokeWidth={19} d="M0 48 72 0" />
    <Path stroke="#000" strokeWidth={13} d="M0 48 72 0" />
  </Svg>
);
export default SvgTza;
