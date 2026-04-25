import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgPol = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10" {...props}>
    <Path fill="#fff" d="M0 0h16v10H0z" />
    <Path fill="#dc143c" d="M0 5h16v5H0z" />
  </Svg>
);
export default SvgPol;
