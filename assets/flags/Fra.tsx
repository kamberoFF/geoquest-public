import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgFra = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" {...props}>
    <Path fill="#CE1126" d="M0 0h3v2H0z" />
    <Path fill="#fff" d="M0 0h2v2H0z" />
    <Path fill="#002654" d="M0 0h1v2H0z" />
  </Svg>
);
export default SvgFra;
