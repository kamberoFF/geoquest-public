import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMaf = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#ED2939" d="M0 0h900v600H0z" />
    <Path fill="#fff" d="M0 0h600v600H0z" />
    <Path fill="#002395" d="M0 0h300v600H0z" />
  </Svg>
);
export default SvgMaf;
