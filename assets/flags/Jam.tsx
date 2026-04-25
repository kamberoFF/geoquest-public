import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgJam = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 6" {...props}>
    <Path fill="#009B3A" d="M0 0h12v6H0" />
    <Path stroke="#FED100" d="M-6 9 18-3V9L-6-3" />
  </Svg>
);
export default SvgJam;
