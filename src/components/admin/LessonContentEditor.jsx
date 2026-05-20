import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FileText, GripVertical, Plus } from "lucide-react";
import { useMemo } from "react";
import BlockEditor from "./BlockEditor";
import { BLOCK_TYPES, createBlock } from "../../utils/blockTemplates";
import { createMultiLangField, generateId } from "../../utils/courseHelpers";

// Sortable wrapper for blocks
const SortableBlock = ({ block, onChange, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      {/* Drag Handle - only this area initiates drag */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-0 bottom-0 w-8 flex items-center justify-center cursor-grab active:cursor-grabbing bg-slate-900/50 border-r border-transparent group-hover:border-brand-border rounded-l-lg z-10"
        title="Drag to reorder"
      >
        <GripVertical className="h-4 w-4 text-brand-muted opacity-0 group-hover:opacity-100 transition" />
      </div>
      <div className="pl-8">
        <BlockEditor
          block={block}
          onChange={onChange}
          onDelete={onDelete}
          isDragging={isDragging}
        />
      </div>
    </div>
  );
};

const LessonContentEditor = ({ lesson, onChange, currentLang = "en" }) => {
  const contentBlocks = useMemo(() => {
    const content = lesson?.content;

    if (Array.isArray(content)) {
      return content.map((block) => ({
        ...block,
        id: block.id || generateId("block"),
      }));
    }

    if (typeof content === "string") {
      return content.trim()
        ? [
            {
              id: generateId("block"),
              type: "paragraph",
              text: createMultiLangField(content),
            },
          ]
        : [];
    }

    if (content && typeof content === "object") {
      const hasText = Object.values(content).some((value) =>
        String(value || "").trim(),
      );
      return hasText
        ? [
            {
              id: generateId("block"),
              type: "paragraph",
              text: {
                en: content.en || "",
                fr: content.fr || "",
                ar: content.ar || "",
              },
            },
          ]
        : [];
    }

    return [];
  }, [lesson?.content]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleAddBlock = (type) => {
    const newBlock = createBlock(type);
    onChange({
      ...lesson,
      content: [...contentBlocks, newBlock],
    });
  };

  const handleUpdateBlock = (index, updatedBlock) => {
    const newContent = [...contentBlocks];
    newContent[index] = updatedBlock;
    onChange({
      ...lesson,
      content: newContent,
    });
  };

  const handleDeleteBlock = (index) => {
    const newContent = contentBlocks.filter((_, idx) => idx !== index);
    onChange({
      ...lesson,
      content: newContent,
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = contentBlocks.findIndex((b) => b.id === active.id);
      const newIndex = contentBlocks.findIndex((b) => b.id === over.id);

      const newContent = arrayMove(contentBlocks, oldIndex, newIndex);
      onChange({
        ...lesson,
        content: newContent,
      });
    }
  };

  const handleTitleChange = (lang, value) => {
    onChange({
      ...lesson,
      title: {
        ...lesson.title,
        [lang]: value,
      },
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Lesson Title */}
      <div className="border-b border-brand-border p-4">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-5 w-5 text-brand-gold" />
          <h2 className="font-display text-xl font-semibold">Lesson Content</h2>
        </div>
        <input
          type="text"
          value={lesson.title?.[currentLang] || ""}
          onChange={(e) => handleTitleChange(currentLang, e.target.value)}
          placeholder="Lesson title..."
          className="w-full rounded-lg border border-brand-border bg-slate-950/50 px-3 py-2 text-lg font-medium outline-none focus:border-brand-softEmerald"
        />
      </div>

      {/* Block List */}
      <div className="flex-1  overflow-y-auto p-4">
        {contentBlocks.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed border-brand-border">
            <FileText className="mb-3 h-10 w-10 text-brand-muted opacity-50" />
            <p className="mb-4 text-brand-muted">No content blocks yet</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={contentBlocks.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-4">
                {contentBlocks.map((block, index) => (
                  <SortableBlock
                    key={block.id}
                    block={block}
                    onChange={(updated) => handleUpdateBlock(index, updated)}
                    onDelete={() => handleDeleteBlock(index)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add Block Toolbar */}
      <div className="border-t border-brand-border p-4">
        <p className="mb-3 text-sm text-brand-muted">Add Content Block</p>
        <div className="flex flex-wrap gap-2">
          {BLOCK_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => handleAddBlock(type.value)}
              className="flex items-center gap-2 rounded-lg border border-brand-border bg-white/5 px-3 py-2 text-sm transition hover:border-brand-softEmerald hover:bg-white/10"
            >
              <Plus className="h-4 w-4" />
              {type.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LessonContentEditor;
