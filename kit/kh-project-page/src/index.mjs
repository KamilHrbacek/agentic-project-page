// @kh/project-page — canonical project page kit (content layer on top of @kh/project-shell). See README.md.
export { renderProjectPage, counts, themeCss, KPP_VERSION, KPP_ID } from "./render.mjs";
export { validateProject } from "./validate.mjs";
export { SECTIONS, PORTAL_DICTIONARY, checkDictionary } from "./keys.mjs";
export { STRINGS, L } from "./i18n.mjs";
export { ganttSvg } from "./gantt.mjs";
export { zipStore, unzipStore, crc32 } from "./zip.mjs";
export { KPP_SCHEMA } from "./version.mjs";
