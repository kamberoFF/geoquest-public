import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgHnd = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    fill="#00BCE4"
    viewBox="0 0 72 36"
    {...props}
  >
    <Path fill="#fff" d="M0 0h72v36H0z" />
    <Path d="M0 0h72v12H0zm0 24h72v12H0z" />
    <G id="hnd_svg__b">
      <Path
        id="hnd_svg__a"
        d="m26 13 1.176 3.618-3.078-2.236h3.804l-3.078 2.236z"
      />
      <Use xlinkHref="#hnd_svg__a" y={6} />
    </G>
    <Use xlinkHref="#hnd_svg__a" x={10} y={3} />
    <Use xlinkHref="#hnd_svg__b" x={20} />
  </Svg>
);
export default SvgHnd;
