import * as React from "react";
import Svg, { ClipPath, Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgZaf = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 9 6"
    {...props}
  >
    <ClipPath id="zaf_svg__c">
      <Path id="zaf_svg__b" d="m0 0 4.5 3L0 6" />
    </ClipPath>
    <ClipPath id="zaf_svg__a">
      <Path d="M0 0h9v6H0z" />
    </ClipPath>
    <G clipPath="url(#zaf_svg__a)">
      <Path fill="#002395" d="M0 0v6h9V0z" />
      <Path fill="#de3831" d="M0 0v3h9V0z" />
      <G stroke="#fff" strokeWidth={2}>
        <Path id="zaf_svg__d" d="m0 0 4.5 3L0 6m4.5-3H9" />
        <Use
          xlinkHref="#zaf_svg__b"
          stroke="#ffb612"
          clipPath="url(#zaf_svg__c)"
        />
      </G>
      <Use
        xlinkHref="#zaf_svg__d"
        fill="none"
        stroke="#007a4d"
        strokeWidth={1.2}
      />
    </G>
  </Svg>
);
export default SvgZaf;
