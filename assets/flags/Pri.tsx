import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgPri = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 45 30"
    {...props}
  >
    <Path fill="#ed0000" d="M0 0h45v30H0z" />
    <Path stroke="#fff" strokeWidth={6} d="M0 9h45M0 21h45" />
    <Path fill="#0050f0" d="m0 0 25.98 15L0 30z" />
    <G fill="#fff" transform="matrix(5 0 0 5 8.66 15)">
      <G id="pri_svg__b">
        <Path id="pri_svg__a" d="M0 0v1h.5z" transform="rotate(18 3.157 -.5)" />
        <Use xlinkHref="#pri_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#pri_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#pri_svg__b" transform="rotate(-72)" />
      <Use xlinkHref="#pri_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#pri_svg__b" transform="rotate(-144)" />
    </G>
  </Svg>
);
export default SvgPri;
