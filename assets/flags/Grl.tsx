import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGrl = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 12" {...props}>
    <Path fill="#fff" d="M0 0h18v12H0z" />
    <Path fill="#d00c33" d="M0 6h18v6H0zm3 0a4 4 0 0 0 8 0 4 4 0 0 0-8 0" />
  </Svg>
);
export default SvgGrl;
