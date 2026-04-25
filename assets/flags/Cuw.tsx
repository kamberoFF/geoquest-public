import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCuw = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 54 36"
    {...props}
  >
    <Path fill="#002b7f" d="M0 0h54v36H0z" />
    <Path fill="#f9e814" d="M0 22.5h54V27H0z" />
    <G id="cuw_svg__d" fill="#fff">
      <G id="cuw_svg__c">
        <G id="cuw_svg__b">
          <Path id="cuw_svg__a" d="M12 8v4h2z" transform="rotate(18 12 8)" />
          <Use xlinkHref="#cuw_svg__a" x={-24} transform="scale(-1 1)" />
        </G>
        <Use xlinkHref="#cuw_svg__b" transform="rotate(72 12 12)" />
      </G>
      <Use xlinkHref="#cuw_svg__b" transform="rotate(-72 12 12)" />
      <Use xlinkHref="#cuw_svg__c" transform="rotate(144 12 12)" />
    </G>
    <Use xlinkHref="#cuw_svg__d" x={-4} y={-4} transform="scale(.75)" />
  </Svg>
);
export default SvgCuw;
