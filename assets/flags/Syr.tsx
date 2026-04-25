import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSyr = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 180 120"
    {...props}
  >
    <Path d="M0 0h180v120H0z" />
    <Path fill="#fff" d="M0 0h180v80H0z" />
    <Path fill="#ce1126" d="M0 0h180v40H0z" />
    <G id="syr_svg__d" fill="#007a3d">
      <G id="syr_svg__c">
        <G id="syr_svg__b">
          <Path id="syr_svg__a" d="M54 47v13h8" transform="rotate(18 54 47)" />
          <Use xlinkHref="#syr_svg__a" x={-108} transform="scale(-1 1)" />
        </G>
        <Use xlinkHref="#syr_svg__b" transform="rotate(72 54 60)" />
      </G>
      <Use xlinkHref="#syr_svg__b" transform="rotate(-72 54 60)" />
      <Use xlinkHref="#syr_svg__c" transform="rotate(144 54 60)" />
    </G>
    <Use xlinkHref="#syr_svg__d" x={72} />
  </Svg>
);
export default SvgSyr;
