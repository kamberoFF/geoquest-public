import * as React from "react";
import Svg, { Path, G, Use, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgKor = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-36 -24 72 48"
    {...props}
  >
    <Path fill="#fff" d="M-36-24h72v48h-72z" />
    <G transform="rotate(-56.31)">
      <G id="kor_svg__c">
        <Path
          id="kor_svg__a"
          stroke="#000"
          strokeWidth={2}
          d="M-6-25H6m-12 3H6m-12 3H6"
        />
        <Use xlinkHref="#kor_svg__a" y={44} />
      </G>
      <Path stroke="#fff" d="M0 17v10" />
      <Circle r={12} fill="#c60c30" />
      <Path
        fill="#003478"
        d="M0-12A6 6 0 0 0 0 0a6 6 0 0 1 0 12 12 12 0 0 1 0-24"
      />
    </G>
    <G transform="rotate(-123.69)">
      <Use xlinkHref="#kor_svg__c" />
      <Path stroke="#fff" d="M0-23.5v3M0 17v3.5m0 3v3" />
    </G>
  </Svg>
);
export default SvgKor;
