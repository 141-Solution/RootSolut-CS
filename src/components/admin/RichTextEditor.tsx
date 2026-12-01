"use client";

import { useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Placeholder } from "@tiptap/extensions";
import { uploadImage } from "./upload";

interface Props {
  /** Name of the hidden form field that receives the HTML. */
  name: string;
  initialHtml: string;
  placeholder?: string;
}

/**
 * WYSIWYG editor based on Tiptap. Writes its HTML into a hidden input, so it can be
 * used inside a normal <form> that posts to a server action.
 */
export default function RichTextEditor({ name, initialHtml, placeholder }: Props) {
  const [html, setHtml] = useState(initialHtml);

  const editor = useEditor({
    immediatelyRender: false, // required for server-side rendering
    shouldRerenderOnTransaction: true, // keeps toolbar states in sync
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: placeholder ?? "Hier schreiben …" }),
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: "prose prose-chronik max-w-none min-h-[24rem] px-5 py-4 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-300 bg-white focus-within:ring-2 focus-within:ring-[var(--green-deep)]">
      {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b border-stone-200 bg-stone-50" />}
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}

// ── Toolbar ───────────────────────────────────────────────────────────────────

function Toolbar({ editor }: { editor: Editor }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chain = () => editor.chain().focus();

  const openLinkEditor = () => {
    setLinkUrl(editor.getAttributes("link").href ?? "");
    setLinkOpen(true);
  };

  const applyLink = () => {
    const url = linkUrl.trim();
    if (!url) chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|tel:|\/)/.test(url) ? url : `https://${url}` }).run();
    setLinkOpen(false);
  };

  const onImageSelected = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const src = await uploadImage(file);
      chain().setImage({ src, alt: file.name.replace(/\.[^.]+$/, "") }).run();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload fehlgeschlagen.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  return (
    <div className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50">
      <div className="flex flex-wrap items-center gap-1 p-1.5" role="toolbar" aria-label="Formatierung">
        <Btn label="Rückgängig" onClick={() => chain().undo().run()} disabled={!editor.can().undo()}>↶</Btn>
        <Btn label="Wiederholen" onClick={() => chain().redo().run()} disabled={!editor.can().redo()}>↷</Btn>
        <Sep />
        <Btn label="Überschrift" active={editor.isActive("heading", { level: 2 })} onClick={() => chain().toggleHeading({ level: 2 }).run()}>H2</Btn>
        <Btn label="Zwischenüberschrift" active={editor.isActive("heading", { level: 3 })} onClick={() => chain().toggleHeading({ level: 3 }).run()}>H3</Btn>
        <Btn label="Absatz" active={editor.isActive("paragraph")} onClick={() => chain().setParagraph().run()}>¶</Btn>
        <Sep />
        <Btn label="Fett" active={editor.isActive("bold")} onClick={() => chain().toggleBold().run()}><b>B</b></Btn>
        <Btn label="Kursiv" active={editor.isActive("italic")} onClick={() => chain().toggleItalic().run()}><i>I</i></Btn>
        <Btn label="Unterstrichen" active={editor.isActive("underline")} onClick={() => chain().toggleUnderline().run()}><u>U</u></Btn>
        <Btn label="Durchgestrichen" active={editor.isActive("strike")} onClick={() => chain().toggleStrike().run()}><s>S</s></Btn>
        <Sep />
        <Btn label="Aufzählung" active={editor.isActive("bulletList")} onClick={() => chain().toggleBulletList().run()}>• Liste</Btn>
        <Btn label="Nummerierte Liste" active={editor.isActive("orderedList")} onClick={() => chain().toggleOrderedList().run()}>1. Liste</Btn>
        <Btn label="Zitat" active={editor.isActive("blockquote")} onClick={() => chain().toggleBlockquote().run()}>❝</Btn>
        <Btn label="Trennlinie" onClick={() => chain().setHorizontalRule().run()}>―</Btn>
        <Sep />
        <Btn label="Linksbündig" active={editor.isActive({ textAlign: "left" })} onClick={() => chain().setTextAlign("left").run()}><AlignIcon lines={["w-4", "w-3", "w-4", "w-2"]} /></Btn>
        <Btn label="Zentriert" active={editor.isActive({ textAlign: "center" })} onClick={() => chain().setTextAlign("center").run()}><AlignIcon center lines={["w-4", "w-3", "w-4", "w-2"]} /></Btn>
        <Btn label="Blocksatz" active={editor.isActive({ textAlign: "justify" })} onClick={() => chain().setTextAlign("justify").run()}><AlignIcon lines={["w-4", "w-4", "w-4", "w-4"]} /></Btn>
        <Sep />
        <Btn label="Link" active={editor.isActive("link") || linkOpen} onClick={openLinkEditor}>🔗 Link</Btn>
        <Btn label="Bild einfügen" disabled={uploading} onClick={() => fileInput.current?.click()}>
          {uploading ? "Lädt …" : "🖼 Bild"}
        </Btn>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="hidden"
          onChange={(e) => onImageSelected(e.target.files?.[0])}
        />
      </div>

      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-t border-stone-200 px-2 py-2">
          <input
            autoFocus
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); applyLink(); }
              if (e.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://…"
            className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
          />
          <button type="button" onClick={applyLink} className="rounded-lg bg-[var(--green-deep)] px-3 py-1.5 text-sm font-semibold text-white">
            Übernehmen
          </button>
          {editor.isActive("link") && (
            <button type="button" onClick={() => { chain().extendMarkRange("link").unsetLink().run(); setLinkOpen(false); }} className="rounded-lg px-3 py-1.5 text-sm text-red-700 hover:bg-red-50">
              Link entfernen
            </button>
          )}
          <button type="button" onClick={() => setLinkOpen(false)} className="rounded-lg px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100">
            Abbrechen
          </button>
        </div>
      )}

      {error && <p className="border-t border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    </div>
  );
}

function Btn({
  children,
  label,
  onClick,
  active,
  disabled,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the editor selection
      onClick={onClick}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm transition-colors disabled:opacity-40 ${
        active ? "bg-[var(--green-deep)] text-white" : "text-stone-700 hover:bg-stone-200"
      }`}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-5 w-px bg-stone-300" aria-hidden />;
}

function AlignIcon({ lines, center }: { lines: string[]; center?: boolean }) {
  return (
    <span className={`flex w-4 flex-col gap-[3px] ${center ? "items-center" : "items-start"}`} aria-hidden>
      {lines.map((w, i) => (
        <span key={i} className={`h-[2px] rounded bg-current ${w}`} />
      ))}
    </span>
  );
}
