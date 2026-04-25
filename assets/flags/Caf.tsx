import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCaf = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" {...props}>
    <Path fill="#003082" d="M0 0h1200v200H0z" />
    <Path fill="#FFF" d="M0 200h1200v200H0z" />
    <Path fill="#289728" d="M0 400h1200v200H0z" />
    <Path fill="#FFCE00" d="M0 600h1200v200H0z" />
    <Path fill="#D21034" d="M500 0h200v800H500z" />
    <Path
      fill="#FFCE00"
      d="m200 18.594 20.206 62.188h65.39l-52.902 38.435 20.207 62.189L200 142.972l-52.901 38.434 20.207-62.19-52.901-38.434h65.39z"
    />
  </Svg>
);
export default SvgCaf;
