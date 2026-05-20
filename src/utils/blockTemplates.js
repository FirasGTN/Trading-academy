/**
 * Block Type Templates
 * Defines the structure for each block type with multi-language support
 */

import { createMultiLangField, generateId } from "./courseHelpers";

// Base block structure
export const createBaseBlock = (type) => ({
  id: generateId("block"),
  type,
});

// Heading block
export const createHeadingBlock = (level = 1) => ({
  ...createBaseBlock("heading"),
  level,
  text: createMultiLangField(""),
});

// Paragraph block
export const createParagraphBlock = () => ({
  ...createBaseBlock("paragraph"),
  text: createMultiLangField(""),
});

// List block
export const createListBlock = () => ({
  ...createBaseBlock("list"),
  items: {
    en: [],
    fr: [],
    ar: [],
  },
});

// Table block
export const createTableBlock = () => ({
  ...createBaseBlock("table"),
  headers: {
    en: ["Column 1", "Column 2"],
    fr: ["Colonne 1", "Colonne 2"],
    ar: ["العمود 1", "العمود 2"],
  },
  rows: {
    en: [["", ""]],
    fr: [["", ""]],
    ar: [["", ""]],
  },
});

// Image block
export const createImageBlock = () => ({
  ...createBaseBlock("image"),
  url: "",
  caption: createMultiLangField(""),
});

// Block factory
export const createBlock = (type) => {
  const templates = {
    heading: createHeadingBlock,
    paragraph: createParagraphBlock,
    list: createListBlock,
    table: createTableBlock,
    image: createImageBlock,
  };

  return templates[type]?.() || createParagraphBlock();
};

// Block type options for UI
export const BLOCK_TYPES = [
  { value: "heading", label: "Heading", icon: "Heading1" },
  { value: "paragraph", label: "Paragraph", icon: "AlignLeft" },
  { value: "list", label: "List", icon: "List" },
  { value: "table", label: "Table", icon: "Table" },
  { value: "image", label: "Image", icon: "Image" },
];

// Supported languages
export const LANGUAGES = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
];

// Heading levels
export const HEADING_LEVELS = [1, 2, 3, 4, 5, 6];
