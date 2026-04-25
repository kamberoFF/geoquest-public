import * as React from "react";
import Svg, { ClipPath, Path, G, Circle, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgDza = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 60 40"
    {...props}
  >
    <ClipPath id="dza_svg__a">
      <Path d="M0 0h60v40H0zm32.415 28a8 8 0 1 0 0-16 8 8 0 1 0 0 16" />
    </ClipPath>
    <Path fill="#fff" d="M0 0h60v40H0z" />
    <Path fill="#006233" d="M0 0h30v40H0z" />
    <G fill="#d21034">
      <Circle cx={30} cy={20} r={10} clipPath="url(#dza_svg__a)" />
      <G transform="translate(34.045 20)">
        <G id="dza_svg__e">
          <G id="dza_svg__d">
            <Path id="dza_svg__b" d="M5 0H0v3z" transform="rotate(18 5 0)" />
            <Use xlinkHref="#dza_svg__b" transform="scale(1 -1)" />
          </G>
          <Use xlinkHref="#dza_svg__d" transform="rotate(72)" />
        </G>
        <Use xlinkHref="#dza_svg__d" transform="rotate(-72)" />
        <Use xlinkHref="#dza_svg__e" transform="rotate(144)" />
      </G>
    </G>
  </Svg>
);
export default SvgDza;
