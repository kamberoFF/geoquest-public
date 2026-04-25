import * as React from "react";
import Svg, { Defs, G, Path, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGeo = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 300 200"
    {...props}
  >
    <Defs>
      <G id="geo_svg__b">
        <Path
          id="geo_svg__a"
          d="M-6.81-19.417a104 104 0 0 1 0 38.834 55 55 0 0 1 13.62 0 104 104 0 0 1 0-38.834 55 55 0 0 1-13.62 0"
        />
        <Use xlinkHref="#geo_svg__a" transform="rotate(90)" />
      </G>
    </Defs>
    <Path fill="#fff" d="M0 0h300v200H0z" />
    <G fill="#e8112d">
      <Path d="M130 0v80H0v40h130v80h40v-80h130V80H170V0Z" />
      <Use xlinkHref="#geo_svg__b" x={64.45} y={39.45} />
      <Use xlinkHref="#geo_svg__b" x={235.55} y={160.55} />
      <Use xlinkHref="#geo_svg__b" x={235.55} y={39.45} />
      <Use xlinkHref="#geo_svg__b" x={64.45} y={160.55} />
    </G>
  </Svg>
);
export default SvgGeo;
