import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgWlf = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100" {...props}>
    <Path fill="#ed2939" d="M0 0h150v100H0z" />
    <Path fill="#fff" d="M0 0h40v40H0z" />
    <Path fill="#002395" d="M0 0h20v40H0z" />
    <Path fill="none" stroke="#fff" d="M0 40h60V0" />
    <Path
      fill="#fff"
      d="M105 46 93 34h24zm-4 4L89 38v24zm4 4L93 66h24zm4-4 12-12v24z"
    />
  </Svg>
);
export default SvgWlf;
