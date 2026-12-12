import { Handle } from "@xyflow/react";
import { Fragment } from "react";
import { handlePositions, handleSides, hiddenHandle } from "./constants";

export function NodeHandles() {
  return handleSides.map((side) => (
    <Fragment key={side}>
      <Handle
        type="target"
        id={side}
        position={handlePositions[side]}
        isConnectable={false}
        style={hiddenHandle}
      />
      <Handle
        type="source"
        id={side}
        position={handlePositions[side]}
        isConnectable={false}
        style={hiddenHandle}
      />
    </Fragment>
  ));
}
