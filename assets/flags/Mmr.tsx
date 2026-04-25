import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMmr = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 18 12"
    {...props}
  >
    <Path fill="#FECB00" d="M0 0h18v6H0z" />
    <Path fill="#EA2839" d="M0 6h18v6H0z" />
    <Path fill="#34B233" d="M0 4h18v4H0z" />
    <G transform="translate(9 6.422)scale(4.422)">
      <Path id="mmr_svg__a" fill="#FFF" d="M-.325 0 0-1l.325 1z" />
      <Use xlinkHref="#mmr_svg__a" transform="rotate(-144)" />
      <Use xlinkHref="#mmr_svg__a" transform="rotate(-72)" />
      <Use xlinkHref="#mmr_svg__a" transform="rotate(72)" />
      <Use xlinkHref="#mmr_svg__a" transform="rotate(144)" />
    </G>
  </Svg>
);
export default SvgMmr;
