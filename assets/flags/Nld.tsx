import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgNld = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 6" {...props}>
    <Path fill="#21468B" d="M0 0h9v6H0z" />
    <Path fill="#FFF" d="M0 0h9v4H0z" />
    <Path fill="#AE1C28" d="M0 0h9v2H0z" />
  </Svg>
);
export default SvgNld;
