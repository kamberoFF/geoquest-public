import * as React from "react";
import Svg, { Defs, ClipPath, Path, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTuv = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 1200 600"
    {...props}
  >
    <Defs>
      <ClipPath id="tuv_svg__b">
        <Path d="M0 0v150h700v150H600zm0 300v100h300V0h300z" />
      </ClipPath>
      <Path
        id="tuv_svg__a"
        fill="#ffce00"
        d="m0-50.08 29.437 90.596-77.067-55.992h95.26l-77.067 55.993z"
      />
      <Use xlinkHref="#tuv_svg__a" id="tuv_svg__d" transform="rotate(36)" />
    </Defs>
    <Path fill="#00247d" d="M0 0h1200v600H0z" />
    <Path stroke="#fff" strokeWidth={60} d="m0 0 600 300M0 300 600 0" />
    <Path
      stroke="#cf142b"
      strokeWidth={40}
      d="m0 0 600 300M0 300 600 0"
      clipPath="url(#tuv_svg__b)"
    />
    <Path stroke="#fff" strokeWidth={100} d="M300 0v400M0 150h700" />
    <Path stroke="#cf142b" strokeWidth={60} d="M300 0v400M0 150h700" />
    <Path fill="#5b97b1" d="M0 300h600V0h600v600H0z" />
    <Use xlinkHref="#tuv_svg__a" x={645.34} y={540.994} />
    <Use xlinkHref="#tuv_svg__d" x={788.026} y={504.516} />
    <Use xlinkHref="#tuv_svg__d" x={788.026} y={382.532} />
    <Use xlinkHref="#tuv_svg__d" x={914.03} y={473.684} />
    <Use xlinkHref="#tuv_svg__d" x={914.03} y={208.271} />
    <Use xlinkHref="#tuv_svg__a" x={996.442} y={390.046} />
    <Use xlinkHref="#tuv_svg__d" x={1019.928} y={172.078} />
    <Use xlinkHref="#tuv_svg__a" x={1102.836} y={321.554} />
    <Use xlinkHref="#tuv_svg__a" x={1102.836} y={87.486} />
  </Svg>
);
export default SvgTuv;
