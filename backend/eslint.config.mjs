import studio from "@sanity/eslint-config-studio";

// The Studio follows the lint baseline that ships with Sanity Studio projects.
export default [...studio, { ignores: ["dist/**", ".sanity/**"] }];
