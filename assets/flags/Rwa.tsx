import * as React from "react";
import Svg, { Path, G, Use, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgRwa = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 1080 720"
    {...props}
  >
    <Path fill="#00a1de" d="M0 0h1080v360H0z" />
    <Path fill="#fad201" d="M0 360h1080v180H0z" />
    <Path fill="#20603d" d="M0 540h1080v180H0z" />
    <G transform="translate(886.5 188.1)">
      <G id="rwa_svg__b">
        <Path
          id="rwa_svg__a"
          fill="#e5be01"
          d="M116.1 0 35.692 4.699l76.452 25.35L33.26 13.777l67.286 44.273L28.56 21.915l53.534 60.18-60.18-53.534 36.135 71.985L13.777 33.26l16.272 78.884-25.35-76.452L0 116.1-1-1z"
        />
        <Use xlinkHref="#rwa_svg__a" transform="scale(1 -1)" />
      </G>
      <Use xlinkHref="#rwa_svg__b" transform="scale(-1 1)" />
      <Circle r={34.3} fill="#e5be01" stroke="#00a1de" strokeWidth={3.4} />
    </G>
  </Svg>
);
export default SvgRwa;
