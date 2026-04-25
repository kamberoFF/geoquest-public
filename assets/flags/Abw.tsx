import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgAbw = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 27 18"
    {...props}
  >
    <Path fill="#4189dd" d="M0 0h27v18H0z" />
    <Path fill="#f9d616" d="M0 12h27v1H0v1h27v1H0z" />
    <G fill="#fff" transform="translate(4 4)">
      <Path
        id="abw_svg__a"
        d="M0-3 .707-.707 3 0 .707.707 0 3-.707.707-3 0l2.293-.707z"
      />
      <Use xlinkHref="#abw_svg__a" fill="#d21034" transform="scale(.77038)" />
    </G>
  </Svg>
);
export default SvgAbw;
