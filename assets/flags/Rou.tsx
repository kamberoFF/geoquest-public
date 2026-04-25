import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgRou = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" {...props}>
    <Path fill="#002B7F" d="M0 0h1v2H0z" />
    <Path fill="#FCD116" d="M1 0h1v2H1z" />
    <Path fill="#CE1126" d="M2 0h1v2H2z" />
  </Svg>
);
export default SvgRou;
