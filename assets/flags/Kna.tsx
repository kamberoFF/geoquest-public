import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgKna = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 750 500"
    {...props}
  >
    <Path fill="#009e49" d="M750 0H0v500" />
    <Path fill="#ce1126" d="M0 500h750V0" />
    <Path stroke="#fcd116" strokeWidth={210} d="M0 500 750 0" />
    <Path stroke="#000" strokeWidth={150} d="M0 500 750 0" />
    <G id="kna_svg__d" fill="#fff" transform="rotate(-33.69 514.716 -777.095)">
      <G id="kna_svg__b">
        <Path id="kna_svg__a" d="M0-70V0h35" transform="rotate(18 0 -70)" />
        <Use xlinkHref="#kna_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#kna_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#kna_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#kna_svg__b" transform="rotate(216)" />
      <Use xlinkHref="#kna_svg__b" transform="rotate(288)" />
    </G>
    <Use xlinkHref="#kna_svg__d" transform="translate(-285 190)" />
  </Svg>
);
export default SvgKna;
