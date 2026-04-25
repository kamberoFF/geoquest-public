import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgIta = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" {...props}>
    <Path fill="#009246" d="M0 0h1v2H0z" />
    <Path fill="#fff" d="M1 0h1v2H1z" />
    <Path fill="#ce2b37" d="M2 0h1v2H2z" />
  </Svg>
);
export default SvgIta;
