import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgHun = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 6 3" {...props}>
    <Path fill="#436F4D" d="M0 0h6v3H0z" />
    <Path fill="#FFF" d="M0 0h6v2H0z" />
    <Path fill="#CD2A3E" d="M0 0h6v1H0z" />
  </Svg>
);
export default SvgHun;
