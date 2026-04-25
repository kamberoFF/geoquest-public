import * as React from "react";
import Svg, { ClipPath, Path, G, Circle, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgNiu = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 120 60"
    {...props}
  >
    <ClipPath id="niu_svg__a">
      <Path d="M0 0v15h70v15H60zm0 30v10h30V0h30z" />
    </ClipPath>
    <Path fill="#002868" d="M0 0h120v60H0z" />
    <G stroke="#cf142b" strokeWidth={6}>
      <Path stroke="#fff" d="m0 0 60 30m0-30L0 30" />
      <Path
        strokeWidth={4}
        d="m0 0 60 30m0-30L0 30"
        clipPath="url(#niu_svg__a)"
      />
      <Path stroke="#fff" strokeWidth={10} d="M30 0v40M0 15h70" />
      <Path d="M30 0v40M0 15h70" />
    </G>
    <Path fill="#fcd116" d="M60 0h60v60H0V30h60z" />
    <G transform="translate(30 15)">
      <G transform="scale(5.1039)">
        <Circle r={1} fill="#002868" />
        <Path
          id="niu_svg__b"
          fill="#fcd116"
          d="m0-513674 301930 929245-790463-574305h977066l-790463 574305"
          transform="scale(0)"
        />
      </G>
      <Use xlinkHref="#niu_svg__b" transform="matrix(3 0 0 3 -17.5 .29)" />
      <Use xlinkHref="#niu_svg__b" transform="matrix(3 0 0 3 17.5 .29)" />
      <Use xlinkHref="#niu_svg__b" transform="matrix(3 0 0 3 0 10.29)" />
      <Use xlinkHref="#niu_svg__b" transform="matrix(3 0 0 3 0 -9.71)" />
    </G>
  </Svg>
);
export default SvgNiu;
