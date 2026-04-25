import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBih = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 16 8"
    {...props}
  >
    <Path fill="#002395" d="M0 0h16v8H0z" />
    <Path fill="#fecb00" d="M4.24 0h8v8z" />
    <G id="bih_svg__b">
      <Path
        id="bih_svg__a"
        fill="#fff"
        d="M2.353.525 2.8-.85 3.247.525l-1.17-.85h1.446z"
      />
      <Use xlinkHref="#bih_svg__a" x={1} y={1} />
      <Use xlinkHref="#bih_svg__a" x={2} y={2} />
    </G>
    <Use xlinkHref="#bih_svg__b" x={3} y={3} />
    <Use xlinkHref="#bih_svg__b" x={6} y={6} />
  </Svg>
);
export default SvgBih;
