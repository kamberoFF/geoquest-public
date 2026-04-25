import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMco = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 600" {...props}>
    <Path fill="#ce1126" d="M0 0h750v300H0z" />
    <Path fill="#fff" d="M0 300h750v300H0z" />
  </Svg>
);
export default SvgMco;
