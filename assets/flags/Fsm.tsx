import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgFsm = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-19 -10 38 20"
    {...props}
  >
    <Path fill="#75b2dd" d="M-19-10h38v20h-38z" />
    <G id="fsm_svg__d" fill="#fff" transform="translate(0 -6)">
      <G id="fsm_svg__b">
        <Path id="fsm_svg__a" d="M0-2v2h1" transform="rotate(18 0 -2)" />
        <Use xlinkHref="#fsm_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#fsm_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#fsm_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#fsm_svg__b" transform="rotate(216)" />
      <Use xlinkHref="#fsm_svg__b" transform="rotate(288)" />
    </G>
    <Use xlinkHref="#fsm_svg__d" transform="rotate(90)" />
    <Use xlinkHref="#fsm_svg__d" transform="rotate(180)" />
    <Use xlinkHref="#fsm_svg__d" transform="rotate(270)" />
  </Svg>
);
export default SvgFsm;
