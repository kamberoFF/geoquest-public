import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSwe = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10" {...props}>
    <Path fill="#006aa7" d="M0 0h16v10H0z" />
    <Path fill="#fecc00" d="M5 0h2v10H5z" />
    <Path fill="#fecc00" d="M0 4h16v2H0z" />
  </Svg>
);
export default SvgSwe;
