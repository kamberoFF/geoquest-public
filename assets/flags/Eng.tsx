import * as React from "react";
import type { SvgProps } from "react-native-svg";
import Svg, { Path } from "react-native-svg";
const SvgEng = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" {...props}>
    <Path fill="#FFF" d="M0 0h800v480H0" />
    <Path stroke="#C8102E" strokeWidth={96} d="M0 240h800M400 0v480" />
  </Svg>
);
export default SvgEng;
