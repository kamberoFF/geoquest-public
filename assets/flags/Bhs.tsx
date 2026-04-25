import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBhs = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" {...props}>
    <Path fill="#00abc9" d="M0 0h600v300H0z" />
    <Path fill="#fae042" d="M0 100h600v100H0z" />
    <Path d="M0 0v300l259.808-150z" />
  </Svg>
);
export default SvgBhs;
