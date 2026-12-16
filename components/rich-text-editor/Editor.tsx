"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Menubar from "./Menubar";
import TextAlign from "@tiptap/extension-text-align";

const DEFAULT_CONTENT = "<p>Hello learned friend! 🌐</p>";

// TipTap stores content as JSON, but older/seeded rows may hold plain text or HTML.
function getInitialContent(value?: string) {
  if (!value) return DEFAULT_CONTENT;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

const Tiptap = ({
  field,
}: {
  field: { value?: string; onChange: (value: string) => void };
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    editorProps: {
      attributes: {
        class:
          "min-h-[300px] p-4 focus:outline-none prose prose-sm sm:prose-base dark:prose-invert max-w-none",
      },
    },

    onUpdate: ({ editor }) => {
      // Save empty string if editor has no text so Zod .min(3) catches empty editors
      const isEmpty = editor.isEmpty;
      field.onChange(isEmpty ? "" : JSON.stringify(editor.getJSON()));
    },

    content: getInitialContent(field.value),

    immediatelyRender: false,
  });

  if (!editor) return null;

  return (
    <div className="w-full border border-input rounded-lg overflow-hidden dark:bg-input/30">
      <Menubar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
};

export default Tiptap;
