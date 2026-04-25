import * as React from "react";
import Svg, { Path } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: desc */
import type { SvgProps } from "react-native-svg";
const SvgDeu = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 3" {...props}>
    <Path d="M0 0h5v3H0z" />
    <Path fill="#D00" d="M0 1h5v2H0z" />
    <Path fill="#FFCE00" d="M0 2h5v1H0z" />
  </Svg>
);
export default SvgDeu;
