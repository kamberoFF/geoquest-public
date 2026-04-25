import * as React from "react";
import Svg, { Path, Circle, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgPrk = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 72 36"
    {...props}
  >
    <Path fill="#024FA2" d="M0 0h72v36H0z" />
    <Path fill="#fff" d="M0 6h72v24H0z" />
    <Path fill="#ED1C27" d="M0 7h72v22H0z" />
    <Circle cx={24} cy={18} r={8} fill="#fff" />
    <G fill="#ED1C27" transform="translate(24 18)scale(7.75)">
      <G id="prk_svg__b">
        <Path id="prk_svg__a" d="M0 0v1h.5z" transform="rotate(18 3.157 -.5)" />
        <Use xlinkHref="#prk_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#prk_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#prk_svg__b" transform="rotate(-72)" />
      <Use xlinkHref="#prk_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#prk_svg__b" transform="rotate(-144)" />
    </G>
  </Svg>
);
export default SvgPrk;
