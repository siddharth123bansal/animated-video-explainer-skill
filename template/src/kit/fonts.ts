// Pick fonts for THIS video. The display font must cover the script of the on-screen text (add "devanagari", "tamil", "arabic"... to subsets).
import { loadFont as loadDisplay } from "@remotion/google-fonts/Poppins";
import { loadFont as loadText } from "@remotion/google-fonts/WorkSans";

export const display = loadDisplay("normal", { weights: ["700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
export const text = loadText("normal", { weights: ["500", "600", "700"], subsets: ["latin", "latin-ext"] }).fontFamily;
