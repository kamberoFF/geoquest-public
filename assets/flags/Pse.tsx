import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgPse = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" {...props}>
    <Path d="M0 0h1200v200H0z" />
    <Path fill="#FFF" d="M0 200h1200v200H0z" />
    <Path fill="#007A3D" d="M0 400h1200v200H0z" />
    <Path fill="#CE1126" d="m0 0 400 300L0 600Z" />
  </Svg>
);
export default SvgPse;
