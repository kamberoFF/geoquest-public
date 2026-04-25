import * as React from "react";
import Svg, { Path, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgWsm = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 2880 1440"
    {...props}
  >
    <Path fill="#ce1126" d="M0 0h2880v1440H0z" />
    <Path fill="#002b7f" d="M0 0h1440v720H0z" />
    <Path
      fill="#fff"
      d="M720 499.789 781.803 690 620 572.443h200L658.197 690z"
    />
    <Path
      id="wsm_svg__a"
      fill="#fff"
      d="M0-1 .588.809-.952-.309H.952L-.588.809z"
      transform="matrix(84.11696 0 0 82.91796 500 292.918)"
    />
    <Path fill="#fff" d="m945 180 46.353 140L870 233.475h150L898.647 320z" />
    <Use xlinkHref="#wsm_svg__a" x={220} y={-180} />
    <Path
      fill="#fff"
      d="M830 364.894 860.902 460 780 401.22h100L799.098 460z"
    />
  </Svg>
);
export default SvgWsm;
