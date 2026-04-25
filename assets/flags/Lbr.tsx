import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgLbr = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 209 110"
    {...props}
  >
    <Path fill="#bf0a30" d="M0 0h209v110H0z" />
    <Path
      stroke="#fff"
      strokeWidth={10}
      d="M0 15h209M0 35h209M0 55h209M0 75h209M0 95h209"
    />
    <Path fill="#002868" d="M0 0h50v50H0z" />
    <G transform="matrix(15 0 0 15 25 25)">
      <G id="lbr_svg__b">
        <Path
          id="lbr_svg__a"
          fill="#fff"
          d="M0 0v1h.5z"
          transform="rotate(18 3.157 -.5)"
        />
        <Use xlinkHref="#lbr_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#lbr_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#lbr_svg__b" transform="rotate(-72)" />
      <Use xlinkHref="#lbr_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#lbr_svg__b" transform="rotate(-144)" />
    </G>
  </Svg>
);
export default SvgLbr;
