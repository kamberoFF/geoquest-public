import * as React from "react";
import Svg, { ClipPath, Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGbr = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30" {...props}>
    <ClipPath id="gbr_svg__a">
      <Path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
    </ClipPath>
    <Path fill="#00247d" d="M0 0v30h60V0z" />
    <Path stroke="#fff" strokeWidth={6} d="m0 0 60 30m0-30L0 30" />
    <Path
      stroke="#cf142b"
      strokeWidth={4}
      d="m0 0 60 30m0-30L0 30"
      clipPath="url(#gbr_svg__a)"
    />
    <Path stroke="#fff" strokeWidth={10} d="M30 0v30M0 15h60" />
    <Path stroke="#cf142b" strokeWidth={6} d="M30 0v30M0 15h60" />
  </Svg>
);
export default SvgGbr;
