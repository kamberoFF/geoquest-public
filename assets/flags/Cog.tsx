import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCog = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" {...props}>
    <Path fill="#009543" d="M0 0h3v2H0z" />
    <Path fill="#FBDE4A" d="m0 2 2-2h1v2z" />
    <Path fill="#DC241F" d="M3 0v2H1z" />
  </Svg>
);
export default SvgCog;
