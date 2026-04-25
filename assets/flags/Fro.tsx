import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgFro = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 16" {...props}>
    <Path fill="#fff" d="M0 0h22v16H0z" />
    <Path fill="#0065BD" d="M0 10h6v6h4v-6h12V6H10V0H6v6H0z" />
    <Path fill="#ED2939" d="M0 9h7v7h2V9h13V7H9V0H7v7H0z" />
  </Svg>
);
export default SvgFro;
