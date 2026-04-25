import * as React from "react";
import Svg, { Path } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: desc */
import type { SvgProps } from "react-native-svg";
const SvgYem = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#fff" d="M0 0h900v600H0z" />
    <Path fill="#ce1126" d="M0 0h900v200H0z" />
    <Path d="M0 400h900v200H0z" />
  </Svg>
);
export default SvgYem;
