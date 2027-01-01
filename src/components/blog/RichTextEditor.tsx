import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  Table2,
  Undo2,
  X,
} from 'lucide-react';
import { isSafeHttpOrRelativeUrl, sanitizeRichHtml } from '../../utils/blogHelpers';

interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
}

type ModalMode = 'link' | 'image' | null;

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = 'Write your article content here...',
  minHeightClass = 'min-h-[280px]',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [modalUrl, setModalUrl] = useState('');
  const [modalLabel, setModalLabel] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [openInNewTab, setOpenInNewTab] = useState(true);

  useEffect(() => {
    if (sourceMode) return;
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || '';
    }
  }, [value, sourceMode]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    onChange(el.innerHTML);
  };

  const captureSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    } else {
      editorRef.current?.focus();
    }
  };

  const exec = (command: string, val?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, val);
    emitChange();
  };

  const insertHtmlAtCursor = (html: string) => {
    if (sourceMode) {
      onChange(`${value}${html}`);
      return;
    }
    restoreSelection();
    document.execCommand('insertHTML', false, html);
    emitChange();
  };

  const openModal = (mode: ModalMode) => {
    captureSelection();
    setModalError(null);
    setModalUrl('');
    setModalLabel('');
    setOpenInNewTab(true);
    setModalMode(mode);
  };

  const handleModalInsert = () => {
    const cleanUrl = modalUrl.trim();
    if (!isSafeHttpOrRelativeUrl(cleanUrl, { allowRelative: true, allowMailto: modalMode === 'link' })) {
      setModalError('Enter a valid https://, http://, or relative /path URL.');
      return;
    }

    if (modalMode === 'link') {
      const label = modalLabel.trim() || cleanUrl;
      const safeLabel = label.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const targetAttr = openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
      insertHtmlAtCursor(`<a href="${cleanUrl.replace(/"/g, '&quot;')}"${targetAttr}>${safeLabel}</a>`);
    } else if (modalMode === 'image') {
      const alt = modalLabel.trim().replace(/"/g, '&quot;');
      insertHtmlAtCursor(`<img src="${cleanUrl.replace(/"/g, '&quot;')}" alt="${alt}" loading="lazy" />`);
    }

    setModalMode(null);
  };

  const insertSampleTable = () => {
    const tableHtml =
      '<table><thead><tr><th>Aspect</th><th>Details</th></tr></thead><tbody><tr><td>Item 1</td><td>Description</td></tr><tr><td>Item 2</td><td>Description</td></tr></tbody></table><p><br></p>';
    insertHtmlAtCursor(tableHtml);
  };

  const toggleSourceMode = () => {
    if (sourceMode) {
      const sanitized = sanitizeRichHtml(value);
      onChange(sanitized);
      setSourceMode(false);
    } else {
      setSourceMode(true);
    }
  };

  const btnCls =
    'p-2 rounded-md text-[#35251D] hover:bg-[#EFE6D8] disabled:opacity-40 transition-colors cursor-pointer';

  return (
    <div className="border border-[#E5DDD0] rounded-xl bg-white overflow-hidden focus-within:border-[#E87516] focus-within:ring-2 focus-within:ring-[#E87516]/20">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2.5 py-2 bg-[#FAF7F2] border-b border-[#E5DDD0]">
        <button type="button" title="Heading 2" aria-label="Heading 2" onClick={() => exec('formatBlock', '<h2>')} disabled={sourceMode} className={btnCls}>
          <Heading2 className="w-4 h-4" />
        </button>
        <button type="button" title="Heading 3" aria-label="Heading 3" onClick={() => exec('formatBlock', '<h3>')} disabled={sourceMode} className={btnCls}>
          <Heading3 className="w-4 h-4" />
        </button>
        <button type="button" title="Paragraph" aria-label="Paragraph" onClick={() => exec('formatBlock', '<p>')} disabled={sourceMode} className={btnCls}>
          <Pilcrow className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#E5DDD0] mx-1" aria-hidden="true" />

        <button type="button" title="Bold" aria-label="Bold" onClick={() => exec('bold')} disabled={sourceMode} className={btnCls}>
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" title="Italic" aria-label="Italic" onClick={() => exec('italic')} disabled={sourceMode} className={btnCls}>
          <Italic className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#E5DDD0] mx-1" aria-hidden="true" />

        <button type="button" title="Bullet List" aria-label="Bullet List" onClick={() => exec('insertUnorderedList')} disabled={sourceMode} className={btnCls}>
          <List className="w-4 h-4" />
        </button>
        <button type="button" title="Numbered List" aria-label="Numbered List" onClick={() => exec('insertOrderedList')} disabled={sourceMode} className={btnCls}>
          <ListOrdered className="w-4 h-4" />
        </button>
        <button type="button" title="Blockquote" aria-label="Blockquote" onClick={() => exec('formatBlock', '<blockquote>')} disabled={sourceMode} className={btnCls}>
          <Quote className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#E5DDD0] mx-1" aria-hidden="true" />

        <button type="button" title="Insert Link" aria-label="Insert Link" onClick={() => openModal('link')} className={btnCls}>
          <Link2 className="w-4 h-4" />
        </button>
        <button type="button" title="Insert Inline Image" aria-label="Insert Inline Image" onClick={() => openModal('image')} className={btnCls}>
          <ImageIcon className="w-4 h-4" />
        </button>
        <button type="button" title="Insert Table" aria-label="Insert Table" onClick={insertSampleTable} className={btnCls}>
          <Table2 className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#E5DDD0] mx-1" aria-hidden="true" />

        <button type="button" title="Undo" aria-label="Undo" onClick={() => exec('undo')} disabled={sourceMode} className={btnCls}>
          <Undo2 className="w-4 h-4" />
        </button>
        <button type="button" title="Redo" aria-label="Redo" onClick={() => exec('redo')} disabled={sourceMode} className={btnCls}>
          <Redo2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleSourceMode}
          className={`ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
            sourceMode
              ? 'bg-[#701F27] text-white'
              : 'border border-[#E5DDD0] bg-white text-[#35251D] hover:bg-[#EFE6D8]'
          }`}
        >
          {sourceMode ? <Eye className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
          {sourceMode ? 'Visual Editor' : 'HTML Source'}
        </button>
      </div>

      {/* Inline modal for Link / Image insertion */}
      {modalMode && (
        <div className="p-3 bg-[#FBF2E4] border-b border-[#E5DDD0] space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#701F27]">
              {modalMode === 'link' ? 'Insert Link' : 'Insert Inline Image'}
            </p>
            <button
              type="button"
              onClick={() => setModalMode(null)}
              aria-label="Close insert bar"
              className="p-1 text-[#665045] hover:text-[#35251D] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              type="url"
              value={modalUrl}
              onChange={(e) => setModalUrl(e.target.value)}
              placeholder={modalMode === 'link' ? 'https://ujjayini-pooja.sosapient.in' : 'https://ujjayini-pooja.sosapient.in/assets/images/hero_mahakaleshwar_ujjain.jpg'}
              className="px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-white text-xs text-[#35251D]"
            />
            <input
              type="text"
              value={modalLabel}
              onChange={(e) => setModalLabel(e.target.value)}
              placeholder={modalMode === 'link' ? 'Link text (optional)' : 'Image alt text (for SEO & accessibility)'}
              className="px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-white text-xs text-[#35251D]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {modalMode === 'link' ? (
              <label className="inline-flex items-center gap-1.5 text-xs text-[#35251D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={openInNewTab}
                  onChange={(e) => setOpenInNewTab(e.target.checked)}
                  className="accent-[#E87516]"
                />
                Open in new tab
              </label>
            ) : (
              <span className="text-[11px] text-[#665045]">Only safe https://, http://, or /relative URLs allowed.</span>
            )}
            <button
              type="button"
              onClick={handleModalInsert}
              className="px-3 py-1.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold cursor-pointer"
            >
              Insert {modalMode === 'link' ? 'Link' : 'Image'}
            </button>
          </div>
          {modalError && <p className="text-xs text-rose-700">{modalError}</p>}
        </div>
      )}

      {/* Editor Surface */}
      {sourceMode ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<h2>Subheading</h2><p>Write formatted HTML...</p>"
          className={`w-full ${minHeightClass} p-4 text-xs font-mono text-[#35251D] bg-[#FFFDF9] focus:outline-none resize-y`}
        />
      ) : (
        <div
          id={id}
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          data-placeholder={placeholder}
          className={`rich-editor-surface w-full ${minHeightClass} p-4 text-sm leading-relaxed text-[#35251D] focus:outline-none overflow-y-auto empty:before:content-[attr(data-placeholder)] empty:before:text-[#8B7567] [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#701F27] [&_h2]:mt-5 [&_h2]:mb-2 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#35251D] [&_h3]:mt-4 [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_blockquote]:border-l-4 [&_blockquote]:border-[#D4A64A] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-[#665045] [&_blockquote]:my-3 [&_a]:text-[#701F27] [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_img]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-[#E5DDD0] [&_th]:bg-[#FAF7F2] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_td]:border [&_td]:border-[#E5DDD0] [&_td]:px-3 [&_td]:py-2 [&_td]:text-xs`}
        />
      )}
    </div>
  );
}
