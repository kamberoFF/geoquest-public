import * as React from "react";
import Svg, { Path, G, Circle, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgInd = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 225 150"
    {...props}
  >
    <Path fill="#f93" d="M0 0h225v150H0z" />
    <Path fill="#fff" d="M0 50h225v50H0z" />
    <Path fill="#128807" d="M0 100h225v50H0z" />
    <G transform="translate(112.5 75)">
      <Circle r={20} fill="#008" />
      <Circle r={17.5} fill="#fff" />
      <Circle r={3.5} fill="#008" />
      <G id="ind_svg__d">
        <G id="ind_svg__c">
          <G id="ind_svg__b">
            <G id="ind_svg__a" fill="#008">
              <Circle r={0.875} transform="rotate(7.5 -8.75 133.5)" />
              <Path d="M0 17.5.6 7 0 2l-.6 5z" />
            </G>
            <Use xlinkHref="#ind_svg__a" transform="rotate(15)" />
          </G>
          <Use xlinkHref="#ind_svg__b" transform="rotate(30)" />
        </G>
        <Use xlinkHref="#ind_svg__c" transform="rotate(60)" />
      </G>
      <Use xlinkHref="#ind_svg__d" transform="rotate(120)" />
      <Use xlinkHref="#ind_svg__d" transform="rotate(-120)" />
    </G>
  </Svg>
);
export default SvgInd;
