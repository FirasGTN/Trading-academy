import {
  AlignLeft,
  GripVertical,
  Heading1,
  Image,
  List,
  Plus,
  Table,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { LANGUAGES, HEADING_LEVELS } from "../../utils/blockTemplates";
import {
  addListItem,
  removeListItem,
  updateListItem,
} from "../../utils/courseHelpers";
import TableEditor from "./TableEditor";

const BlockEditor = ({ block, onChange, onDelete, isDragging }) => {
  const [showLangTabs, setShowLangTabs] = useState(false);
  const [currentLang, setCurrentLang] = useState("en");

  const handleTextChange = (lang, value) => {
    onChange({
      ...block,
      text: {
        ...block.text,
        [lang]: value,
      },
    });
  };

  const handleLevelChange = (level) => {
    onChange({
      ...block,
      level: parseInt(level),
    });
  };

  const handleUrlChange = (url) => {
    onChange({
      ...block,
      url,
    });
  };

  const handleCaptionChange = (lang, value) => {
    onChange({
      ...block,
      caption: {
        ...block.caption,
        [lang]: value,
      },
    });
  };

  const handleListItemChange = (lang, index, value) => {
    const updated = updateListItem(block, lang, index, value);
    onChange(updated);
  };

  const handleAddListItem = () => {
    const updated = addListItem(block, currentLang);
    onChange(updated);
  };

  const handleRemoveListItem = (index) => {
    const updated = removeListItem(block, currentLang, index);
    onChange(updated);
  };

  const getBlockIcon = (type) => {
    const icons = {
      heading: Heading1,
      paragraph: AlignLeft,
      list: List,
      table: Table,
      image: Image,
    };
    return icons[type] || AlignLeft;
  };

  const BlockIcon = getBlockIcon(block.type);

  const renderBlockContent = () => {
    switch (block.type) {
      case "heading":
        return (
          <div className="space-y-3">
            <select
              value={block.level || 1}
              onChange={(e) => handleLevelChange(e.target.value)}
              className="rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
            >
              {HEADING_LEVELS.map((level) => (
                <option key={level} value={level}>
                  Heading {level}
                </option>
              ))}
            </select>

            <div className="space-y-2">
              <div className="flex gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setCurrentLang(lang.code)}
                    className={`rounded px-2 py-1 text-xs font-medium transition ${
                      currentLang === lang.code
                        ? "bg-brand-emerald/20 text-brand-softEmerald"
                        : "text-brand-muted hover:text-white"
                    }`}
                  >
                    {lang.code.toUpperCase()}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={block.text?.[currentLang] || ""}
                onChange={(e) => handleTextChange(currentLang, e.target.value)}
                placeholder={`Heading ${block.level || 1} text...`}
                className="w-full rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
              />
            </div>
          </div>
        );

      case "paragraph":
        return (
          <div className="space-y-2">
            <div className="flex gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setCurrentLang(lang.code)}
                  className={`rounded px-2 py-1 text-xs font-medium transition ${
                    currentLang === lang.code
                      ? "bg-brand-emerald/20 text-brand-softEmerald"
                      : "text-brand-muted hover:text-white"
                  }`}
                >
                  {lang.code.toUpperCase()}
                </button>
              ))}
            </div>
            <textarea
              value={block.text?.[currentLang] || ""}
              onChange={(e) => handleTextChange(currentLang, e.target.value)}
              placeholder="Paragraph text..."
              rows={4}
              className="w-full rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
            />
          </div>
        );

      case "list":
        return (
          <div className="space-y-2">
            <div className="flex gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setCurrentLang(lang.code)}
                  className={`rounded px-2 py-1 text-xs font-medium transition ${
                    currentLang === lang.code
                      ? "bg-brand-emerald/20 text-brand-softEmerald"
                      : "text-brand-muted hover:text-white"
                  }`}
                >
                  {lang.code.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {(block.items?.[currentLang] || []).map((item, index) => (
                <div key={index} className="flex gap-2">
                  <span className="flex h-9 items-center text-brand-muted">
                    •
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      handleListItemChange(currentLang, index, e.target.value)
                    }
                    placeholder={`List item ${index + 1}`}
                    className="flex-1 rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveListItem(index)}
                    className="rounded-lg border border-brand-border p-2 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4 text-rose-400" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddListItem}
              className="flex items-center gap-2 rounded-lg border border-dashed border-brand-border px-3 py-2 text-sm text-brand-muted transition hover:border-brand-softEmerald hover:text-brand-softEmerald"
            >
              <Plus className="h-4 w-4" />
              Add Item
            </button>
          </div>
        );

      case "table":
        return (
          <TableEditor
            block={block}
            onChange={onChange}
            currentLang={currentLang}
          />
        );

      case "image":
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={block.url || ""}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="Image URL..."
              className="w-full rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
            />

            {block.url && (
              <div className="overflow-hidden rounded-lg border border-brand-border">
                <img
                  src={block.url}
                  alt="Preview"
                  className="max-h-48 w-full object-cover"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              </div>
            )}

            <div className="space-y-2">
              <div className="flex gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setCurrentLang(lang.code)}
                    className={`rounded px-2 py-1 text-xs font-medium transition ${
                      currentLang === lang.code
                        ? "bg-brand-emerald/20 text-brand-softEmerald"
                        : "text-brand-muted hover:text-white"
                    }`}
                  >
                    {lang.code.toUpperCase()}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={block.caption?.[currentLang] || ""}
                onChange={(e) =>
                  handleCaptionChange(currentLang, e.target.value)
                }
                placeholder="Caption text..."
                className="w-full rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
              />
            </div>
          </div>
        );

      case "text":
        return (
          <div className="space-y-2">
            <div className="flex gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setCurrentLang(lang.code)}
                  className={`rounded px-2 py-1 text-xs font-medium transition ${
                    currentLang === lang.code
                      ? "bg-brand-emerald/20 text-brand-softEmerald"
                      : "text-brand-muted hover:text-white"
                  }`}
                >
                  {lang.code.toUpperCase()}
                </button>
              ))}
            </div>
            <textarea
              value={
                block.value?.[currentLang] || block.text?.[currentLang] || ""
              }
              onChange={(e) => handleTextChange(currentLang, e.target.value)}
              placeholder="Text content..."
              rows={4}
              className="w-full rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-brand-softEmerald"
            />
          </div>
        );
      default:
        return (
          <p className="text-sm text-brand-muted">
            Unknown block type: {block.type}
          </p>
        );
    }
  };

  return (
    <div
      className={`group relative rounded-lg border border-brand-border bg-slate-950/30 p-4 transition ${
        isDragging
          ? "border-brand-softEmerald opacity-50"
          : "hover:border-brand-softEmerald/50"
      }`}
    >
      {/* Drag Handle */}
      {/* <div className="absolute left-0 top-0 -translate-x-1/2 translate-y-1/2 rounded bg-slate-900 p-1 opacity-0 transition group-hover:opacity-100">
        <GripVertical className="h-4 w-4 cursor-grab text-brand-muted" />
      </div> */}

      {/* Block Type Indicator */}
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-brand-emerald/10">
          <BlockIcon className="h-4 w-4 text-brand-emerald" />
        </div>
        <span className="text-xs font-medium text-brand-muted capitalize">
          {block.type} Block
        </span>
      </div>

      {/* Block Content */}
      {renderBlockContent()}

      {/* Delete Button */}
      <button
        type="button"
        onClick={onDelete}
        className="absolute right-2 top-2 rounded-lg border border-brand-border p-1.5 opacity-0 transition hover:bg-rose-500/20 group-hover:opacity-100"
        title="Delete Block"
      >
        <Trash2 className="h-4 w-4 text-rose-400" />
      </button>
    </div>
  );
};

export default BlockEditor;
