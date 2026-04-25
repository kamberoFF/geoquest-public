import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMus = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 6 4" {...props}>
    <Path fill="#EA2839" d="M0 0h6v1H0z" />
    <Path fill="#1A206D" d="M0 1h6v1H0z" />
    <Path fill="#FFD500" d="M0 2h6v1H0z" />
    <Path fill="#00A551" d="M0 3h6v1H0z" />
  </Svg>
);
export default SvgMus;
