import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgUkr = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" {...props}>
    <Path fill="#005BBB" d="M0 0h1200v800H0z" />
    <Path fill="#FFD500" d="M0 400h1200v400H0z" />
  </Svg>
);
export default SvgUkr;
