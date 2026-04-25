import * as React from "react";
import Svg, { Rect, Path, Use, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTwn = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-60 -40 240 160"
    {...props}
  >
    <Rect width="100%" height="100%" x={-60} y={-40} fill="#fe0000" />
    <Rect width="50%" height="50%" x={-60} y={-40} fill="#000095" />
    <Path
      id="twn_svg__a"
      fill="#fff"
      d="M8 0 0 30-8 0l8-30M0 8l30-8L0-8l-30 8"
    />
    <Use xlinkHref="#twn_svg__a" transform="rotate(30)" />
    <Use xlinkHref="#twn_svg__a" transform="rotate(60)" />
    <Circle r={17} fill="#000095" />
    <Circle r={15} fill="#fff" />
  </Svg>
);
export default SvgTwn;
