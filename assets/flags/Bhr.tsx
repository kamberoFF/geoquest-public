import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBhr = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 90" {...props}>
    <Path fill="#fff" d="M0 0h150v90H0" />
    <Path
      fill="#ce1126"
      d="M150 0H37l23 9-23 9 23 9-23 9 23 9-23 9 23 9-23 9 23 9-23 9h113"
    />
  </Svg>
);
export default SvgBhr;
