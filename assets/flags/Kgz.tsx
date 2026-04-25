import * as React from "react";
import Svg, { ClipPath, Circle, Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgKgz = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 250 150"
    {...props}
  >
    <ClipPath id="kgz_svg__d">
      <Circle r={25} />
    </ClipPath>
    <Path fill="#e8112d" d="M0 0h250v150H0z" />
    <G transform="translate(125 75)">
      <G id="kgz_svg__c" transform="scale(.25)">
        <G id="kgz_svg__b">
          <Path
            id="kgz_svg__a"
            fill="#ffef00"
            d="M-8.4 108C0 130-18 164 0 180c-6-24 14-50 8.4-72s-25.2-22-16.8 0"
          />
          <Use xlinkHref="#kgz_svg__a" transform="rotate(90)" />
          <Use xlinkHref="#kgz_svg__a" transform="rotate(180)" />
          <Use xlinkHref="#kgz_svg__a" transform="rotate(270)" />
        </G>
        <Use xlinkHref="#kgz_svg__b" transform="rotate(18)" />
        <Use xlinkHref="#kgz_svg__b" transform="rotate(36)" />
        <Use xlinkHref="#kgz_svg__b" transform="rotate(54)" />
        <Use xlinkHref="#kgz_svg__b" transform="rotate(72)" />
      </G>
      <Use xlinkHref="#kgz_svg__c" transform="rotate(9)" />
      <Circle r={27} fill="#e8112d" />
      <Circle cy={-1.5} r={22.5} fill="#ffef00" />
      <G id="kgz_svg__e" fill="#e8112d" clipPath="url(#kgz_svg__d)">
        <Path d="M-23.055 18a37.755 37.755 0 1 1 75.51 0h.305a36.26 36.26 0 1 0-72.52 0z" />
        <Path d="M-17.601 18A35.301 35.301 0 1 1 53 18h.424a33.925 33.925 0 1 0-67.85 0z" />
        <Path d="M20.7-15.052a33.052 33.052 0 1 0 0 66.104l1.8-1.232a31.82 31.82 0 1 1 0-63.64z" />
      </G>
      <Use xlinkHref="#kgz_svg__e" transform="scale(-1 1)" />
    </G>
  </Svg>
);
export default SvgKgz;
