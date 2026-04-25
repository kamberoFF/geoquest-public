import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCpv = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 510 300"
    {...props}
  >
    <Path fill="#003893" d="M0 0h510v300H0z" />
    <Path fill="#fff" d="M0 150h510v75H0z" />
    <Path fill="#cf2027" d="M0 175h510v25H0z" />
    <G fill="#f7d116" transform="translate(191.25 187.5)">
      <G id="cpv_svg__e">
        <G id="cpv_svg__d" transform="translate(0 -75)">
          <G id="cpv_svg__b">
            <Path
              id="cpv_svg__a"
              d="M0-15V0h7.5"
              transform="rotate(18 0 -15)"
            />
            <Use xlinkHref="#cpv_svg__a" transform="scale(-1 1)" />
          </G>
          <Use xlinkHref="#cpv_svg__b" transform="rotate(72)" />
          <Use xlinkHref="#cpv_svg__b" transform="rotate(144)" />
          <Use xlinkHref="#cpv_svg__b" transform="rotate(216)" />
          <Use xlinkHref="#cpv_svg__b" transform="rotate(288)" />
        </G>
        <Use xlinkHref="#cpv_svg__d" y={150} />
      </G>
      <Use xlinkHref="#cpv_svg__e" transform="rotate(72)" />
      <Use xlinkHref="#cpv_svg__e" transform="rotate(144)" />
      <Use xlinkHref="#cpv_svg__e" transform="rotate(216)" />
      <Use xlinkHref="#cpv_svg__e" transform="rotate(288)" />
    </G>
  </Svg>
);
export default SvgCpv;
