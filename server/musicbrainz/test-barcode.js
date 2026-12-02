import { validateBarcode } from "./musicbrainz.js";

const result = await validateBarcode(
  "White Light/White Heat",
  "The Velvet Underground",
  "0042282511928"
);

console.log("Verified:", result);