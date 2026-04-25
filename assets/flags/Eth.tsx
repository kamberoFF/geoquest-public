import * as React from "react";
import Svg, { Path, G, Circle, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgEth = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 720 360"
    {...props}
  >
    <Path fill="#da121a" d="M0 0h720v360H0z" />
    <Path fill="#fcdd09" d="M0 0h720v240H0z" />
    <Path fill="#078930" d="M0 0h720v120H0z" />
    <G transform="translate(360 180)">
      <Circle r={120} fill="#0f47af" />
      <G id="eth_svg__a">
        <Path
          fill="#fcdd09"
          d="m0-96-4.206 12.944 17.348 53.39h-23.13l-2.599 8h74.163l11.011-8H21.553z"
        />
        <Path
          stroke="#fcdd09"
          strokeWidth={4}
          d="m25.863-35.597 30.564-42.069"
        />
      </G>
      <Use xlinkHref="#eth_svg__a" transform="rotate(72)" />
      <Use xlinkHref="#eth_svg__a" transform="rotate(144)" />
      <Use xlinkHref="#eth_svg__a" transform="rotate(216)" />
      <Use xlinkHref="#eth_svg__a" transform="rotate(288)" />
    </G>
  </Svg>
);
export default SvgEth;
