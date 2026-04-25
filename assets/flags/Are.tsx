import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgAre = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 6" {...props}>
    <Path fill="#00732f" d="M0 0h12v2H0z" />
    <Path fill="#fff" d="M0 2h12v2H0z" />
    <Path d="M0 4h12v2H0z" />
    <Path fill="red" d="M0 0h3v6H0z" />
  </Svg>
);
export default SvgAre;
