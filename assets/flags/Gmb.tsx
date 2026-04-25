import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGmb = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 27 18" {...props}>
    <Path fill="#3A7728" d="M0 0h27v18H0" />
    <Path fill="#0C1C8C" d="M0 0h27v11H0" />
    <Path fill="#CE1126" d="M0 0h27v6H0" />
    <Path stroke="#FFF" d="M0 6.5h27m0 5H0" />
  </Svg>
);
export default SvgGmb;
