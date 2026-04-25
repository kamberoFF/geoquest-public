import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGab = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" {...props}>
    <Path fill="#3a75c4" d="M0 0h400v300H0z" />
    <Path fill="#fcd116" d="M0 0h400v200H0z" />
    <Path fill="#009e60" d="M0 0h400v100H0z" />
  </Svg>
);
export default SvgGab;
