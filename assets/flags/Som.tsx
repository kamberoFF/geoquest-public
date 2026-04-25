import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSom = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 81 54"
    {...props}
  >
    <Path fill="#4189DD" d="M0 0h81v54H0z" />
    <G transform="matrix(13 0 0 13 40.5 27)">
      <G id="som_svg__b">
        <Path
          id="som_svg__a"
          fill="#fff"
          d="M0 0v1h.5z"
          transform="rotate(18 3.157 -.5)"
        />
        <Use xlinkHref="#som_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#som_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#som_svg__b" transform="rotate(-72)" />
      <Use xlinkHref="#som_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#som_svg__b" transform="rotate(-144)" />
    </G>
  </Svg>
);
export default SvgSom;
