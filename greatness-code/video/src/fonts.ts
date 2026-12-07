// Marcellus (Roman capitals, titles), Cormorant Garamond (quotes) and Inter (captions, labels): all SIL OFL 1.1,
// files and licences in video/public/fonts. Rendering waits until they are loaded.
import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender, staticFile } from "remotion";

const handle = delayRender("Loading fonts");
Promise.all([
  loadFont({ family: "Marcellus", url: staticFile("fonts/marcellus-latin-400-normal.woff2"), weight: "400" }),
  loadFont({ family: "Cormorant", url: staticFile("fonts/cormorant-garamond-latin-600-normal.woff2"), weight: "600" }),
  loadFont({ family: "Cormorant", url: staticFile("fonts/cormorant-garamond-latin-500-italic.woff2"), weight: "500", style: "italic" }),
  loadFont({ family: "Inter", url: staticFile("fonts/inter-latin-500-normal.woff2"), weight: "500" }),
  loadFont({ family: "Inter", url: staticFile("fonts/inter-latin-700-normal.woff2"), weight: "700" }),
])
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error("Font loading failed", err);
    continueRender(handle);
  });
