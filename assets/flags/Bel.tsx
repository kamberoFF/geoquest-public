import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBel = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 390" {...props}>
    <Path fill="#ED2939" d="M0 0h450v390H0z" />
    <Path fill="#FAE042" d="M0 0h300v390H0z" />
    <Path d="M0 0h150v390H0z" />
  </Svg>
);
export default SvgBel;
