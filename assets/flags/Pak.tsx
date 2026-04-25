import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgPak = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="-75 -40 120 80" {...props}>
    <Path fill="#fff" d="M-75-40H45v80H-75z" />
    <Path fill="#01411C" d="M-45-40h90v80h-90z" />
    <Circle r={24} fill="#fff" />
    <Circle
      cx={-7}
      cy={-40}
      r={22}
      fill="#01411C"
      transform="rotate(-41.634 45 -40)"
    />
    <Path
      fill="#fff"
      d="m8.751-17.959 10.11 11.373L3.997-9.844l13.94-6.1-7.692 13.129z"
    />
  </Svg>
);
export default SvgPak;
