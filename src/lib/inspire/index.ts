export {
  analyzeInspireSource,
  buildInspireSpec,
  detectInspireBlocks,
  detectInspireSections,
  normalizeInspireSource,
  type NormalizeResult,
} from "./analysis";
export { applyInspireInstruction, type InspireInstructionResult } from "./commands";
export {
  annotatePreviewSections,
  applyImageEdits,
  buildElementStyleCss,
  editHtmlElementStyle,
  isSafeImageSrc,
  mergeElementStyleEdit,
  mergeImageEdit,
  operateHtmlBlock,
  sanitizeElementSelector,
  sanitizeElementStyleEdit,
  sanitizeImageEdit,
  stripPreviewMarkers,
  type HtmlBlockAction,
  type HtmlBlockResult,
} from "./element-edits";
export { inspireHtmlToJsx } from "./jsx";
export {
  INSPIRE_EDITOR_MARK,
  addInspireTextEdit,
  applyElementEdits,
  applyTextEdits,
  effectiveInspireColors,
  injectTextEditor,
  locateInspireElement,
  renderInspireHtml,
  replaceTextNode,
  resolveBlockTokens,
  stripInspireOverrides,
  type InspireElementLocation,
  type RenderInspireOptions,
} from "./transform";
