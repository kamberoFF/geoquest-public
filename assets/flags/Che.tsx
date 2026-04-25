import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgChe = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" {...props}>
    <Path fill="red" d="M0 0h32v32H0z" />
    <Path fill="#fff" d="M6 13h20v6H6z" />
    <Path fill="#fff" d="M13 6h6v20h-6z" />
  </Svg>
);
export default SvgChe;
