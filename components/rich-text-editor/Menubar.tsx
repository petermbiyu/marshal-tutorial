import React from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { Toggle } from "../ui/toggle";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  Italic,
  ListIcon,
  ListOrderedIcon,
  Redo2Icon,
  Strikethrough,
  Undo2Icon,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "../ui/button";

// interface editorProps {
//   editor: Editor;
// }

const Menubar = ({ editor }: { editor: Editor }) => {
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      if (!ctx.editor) return null;
      return {
        isBold: ctx.editor.isActive("bold"),
        isItalic: ctx.editor.isActive("italic"),
        isStrike: ctx.editor.isActive("strike"),
        isH1: ctx.editor.isActive("heading", { level: 1 }),
        isH2: ctx.editor.isActive("heading", { level: 2 }),
        isH3: ctx.editor.isActive("heading", { level: 3 }),
        isBulletList: ctx.editor.isActive("bulletList"),
        isOrderedList: ctx.editor.isActive("orderedList"),
        isAlignLeft: ctx.editor.isActive({ textAlign: "left" }),
        isAlignCenter: ctx.editor.isActive({ textAlign: "center" }),
        isAlignRight: ctx.editor.isActive({ textAlign: "right" }),
        isAlignJustify: ctx.editor.isActive({ textAlign: "justify" }),
        canUndo: ctx.editor.can().undo(),
        canRedo: ctx.editor.can().redo(),
      };
    },
  });
  if (!editor || !editorState) {
    return null;
  }
  return (
    <div className="border-b border-b-input rounded-t-lg p-2 bg-card flex flex-wrap gap-1 items-center">
      <TooltipProvider>
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isBold}
                  onPressedChange={() =>
                    editor.chain().focus().toggleBold().run()
                  }
                  className={cn(
                    editorState?.isBold && "bg-muted text-muted-foreground",
                  )}
                >
                  <Bold />
                </Toggle>
              }
            />
            <TooltipContent>Bold</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isItalic}
                  onPressedChange={() =>
                    editor.chain().focus().toggleItalic().run()
                  }
                  className={cn(
                    editorState?.isItalic && "bg-muted text-muted-foreground",
                  )}
                >
                  <Italic />
                </Toggle>
              }
            />
            <TooltipContent>Italic</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isStrike}
                  onPressedChange={() =>
                    editor.chain().focus().toggleStrike().run()
                  }
                  className={cn(
                    editorState?.isStrike && "bg-muted text-muted-foreground",
                  )}
                >
                  <Strikethrough />
                </Toggle>
              }
            />
            <TooltipContent>Strike</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isH1}
                  onPressedChange={() =>
                    editor.chain().focus().toggleHeading({ level: 1 }).run()
                  }
                  className={cn(
                    editor.isActive("heading", { level: 1 }) &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  <Heading1Icon />
                </Toggle>
              }
            />
            <TooltipContent>Heading 1</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isH2}
                  onPressedChange={() =>
                    editor.chain().focus().toggleHeading({ level: 2 }).run()
                  }
                  className={cn(
                    editorState?.isH2 && "bg-muted text-muted-foreground",
                  )}
                >
                  <Heading2Icon />
                </Toggle>
              }
            />
            <TooltipContent>Heading 2</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isH3}
                  onPressedChange={() =>
                    editor.chain().focus().toggleHeading({ level: 3 }).run()
                  }
                  className={cn(
                    editorState?.isH3 && "bg-muted text-muted-foreground",
                  )}
                >
                  <Heading3Icon />
                </Toggle>
              }
            />
            <TooltipContent>Heading 3</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isBulletList}
                  onPressedChange={() =>
                    editor.chain().focus().toggleBulletList().run()
                  }
                  className={cn(
                    editorState?.isBulletList &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  <ListIcon />
                </Toggle>
              }
            />
            <TooltipContent>BulletList</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isOrderedList}
                  onPressedChange={() =>
                    editor.chain().focus().toggleOrderedList().run()
                  }
                  className={cn(
                    editorState?.isOrderedList &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  <ListOrderedIcon />
                </Toggle>
              }
            />
            <TooltipContent>OrderedList</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
        </div>
        <div className="w-px h-6 bg-border mx-2"></div>
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isAlignLeft}
                  onPressedChange={() =>
                    editor.chain().focus().setTextAlign("left").run()
                  }
                  className={cn(
                    editorState?.isAlignLeft &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  <AlignLeft />
                </Toggle>
              }
            />
            <TooltipContent>Align Left</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isAlignCenter}
                  onPressedChange={() =>
                    editor.chain().focus().setTextAlign("center").run()
                  }
                  className={cn(
                    editorState?.isAlignCenter &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  <AlignCenter />
                </Toggle>
              }
            />
            <TooltipContent>Align Center</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isAlignRight}
                  onPressedChange={() =>
                    editor.chain().focus().setTextAlign("right").run()
                  }
                  className={cn(
                    editorState?.isAlignRight &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  <AlignRight />
                </Toggle>
              }
            />
            <TooltipContent>Align Right</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  size={"sm"}
                  pressed={editorState?.isAlignJustify}
                  onPressedChange={() =>
                    editor.chain().focus().setTextAlign("justify").run()
                  }
                  className={cn(
                    editorState?.isAlignJustify &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  <AlignJustify />
                </Toggle>
              }
            />
            <TooltipContent>Align Justify</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
        </div>
        <div className="w-px h-6 bg-border mx-2"></div>
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  size={"sm"}
                  variant={"ghost"}
                  type="button"
                  onClick={() => editor.chain().focus().undo().run()}
                  disabled={!editorState?.canUndo}
                >
                  <Undo2Icon />
                </Button>
              }
            />
            <TooltipContent>Undo</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  size={"sm"}
                  variant={"ghost"}
                  type="button"
                  onClick={() => editor.chain().focus().redo().run()}
                  disabled={!editorState?.canRedo}
                >
                  <Redo2Icon />
                </Button>
              }
            />
            <TooltipContent>Redo</TooltipContent>

            {/* </TooltipTrigger> */}
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
};

export default Menubar;
