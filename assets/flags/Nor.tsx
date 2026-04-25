import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgNor = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 800" {...props}>
    <Path fill="#ef2b2d" d="M0 0h1100v800H0z" />
    <Path fill="#fff" d="M300 0h200v800H300z" />
    <Path fill="#fff" d="M0 300h1100v200H0z" />
    <Path fill="#002868" d="M350 0h100v800H350z" />
    <Path fill="#002868" d="M0 350h1100v100H0z" />
  </Svg>
);
export default SvgNor;
