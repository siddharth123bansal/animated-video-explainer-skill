import type React from "react";
import { Hook } from "./Hook";
import { Problem } from "./Problem";

/** One component per scene of kind "scene". The key is the scene id in video.json */
export const SCENES: Record<string, React.FC> = { Hook, Problem };
