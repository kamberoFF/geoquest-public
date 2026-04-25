import * as React from "react";
import Svg, { Path, Circle, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCom = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 500 300"
    {...props}
  >
    <Path fill="#ffc61e" d="M0 0h500v300H0z" />
    <Path fill="#fff" d="M0 75h500v225H0z" />
    <Path fill="#ce1126" d="M0 150h500v150H0z" />
    <Path fill="#3a75c4" d="M0 225h500v75H0z" />
    <Path fill="#3d8e33" d="m0 300 250-150L0 0z" />
    <Circle cx={85} cy={150} r={67.5} fill="#fff" />
    <Circle cx={115} cy={150} r={67.5} fill="#3d8e33" />
    <Path
      id="com_svg__a"
      fill="#fff"
      d="M88.112 97.825h9.083L100 89.187l2.805 8.638h9.083l-7.347 5.337 2.806 8.638-7.347-5.338-7.347 5.338 2.806-8.638z"
    />
    <Use xlinkHref="#com_svg__a" y={32.208} />
    <Use xlinkHref="#com_svg__a" y={64.417} />
    <Use xlinkHref="#com_svg__a" y={96.625} />
  </Svg>
);
export default SvgCom;
