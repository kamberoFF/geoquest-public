import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgLux = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" {...props}>
    <Path fill="#00A1DE" d="M0 300h1000v300H0z" />
    <Path fill="#ed2939" d="M0 0h1000v300H0z" />
    <Path fill="#fff" d="M0 200h1000v200H0z" />
  </Svg>
);
export default SvgLux;
