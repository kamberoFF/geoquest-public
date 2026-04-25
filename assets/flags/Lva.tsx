import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgLva = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" {...props}>
    <Path fill="#9E3039" d="M0 0h1200v600H0" />
    <Path fill="#FFF" d="M0 240h1200v120H0" />
  </Svg>
);
export default SvgLva;
