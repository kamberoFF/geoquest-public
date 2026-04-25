import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCri = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 6" {...props}>
    <Path fill="#002b7f" d="M0 0h10v6H0z" />
    <Path fill="#fff" d="M0 1h10v4H0z" />
    <Path fill="#ce1126" d="M0 2h10v2H0z" />
  </Svg>
);
export default SvgCri;
