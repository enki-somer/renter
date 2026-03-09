'use client';

import { useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useQueryClient } from '@tanstack/react-query';
import { contractApi } from '../../lib/api';
import { Button } from '../ui/button';
import { Save, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import DOMPurify from 'dompurify';

interface ContractEditorProps {
  leaseId: string;
  onSave?: () => void;
  onCancel?: () => void;
}

export default function ContractEditor({ leaseId, onSave, onCancel }: ContractEditorProps) {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [initialHTML, setInitialHTML] = useState<string>('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Disable some features that might interfere with RTL
        heading: {
          levels: [1, 2, 3],
        },
        // Preserve paragraph classes
        paragraph: {
          HTMLAttributes: {
            class: null, // Allow any class
          },
        },
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none focus:outline-none min-h-[800px] p-4',
        dir: 'rtl',
        style: 'font-family: "Amiri", "Noto Naskh Arabic", "Cairo", serif; direction: rtl; text-align: right; line-height: 1.5; font-size: 14px; color: #000000;',
      },
    },
  });

  useEffect(() => {
    const loadHTML = async () => {
      try {
        setIsLoading(true);
        const html = await contractApi.getHTML(leaseId, 'edited');
        setInitialHTML(html);
        
        // Sanitize HTML before setting in editor - preserve all classes including bismillah
        const sanitized = DOMPurify.sanitize(html, {
          ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'div', 'span', 'footer'],
          ALLOWED_ATTR: ['class', 'dir', 'style', 'id'],
        });
        
        editor?.commands.setContent(sanitized);
      } catch (error) {
        console.error('Error loading contract HTML:', error);
        toast.error('فشل في تحميل العقد', {
          description: error instanceof Error ? error.message : 'خطأ غير معروف',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (leaseId && editor) {
      loadHTML();
    }
  }, [leaseId, editor]);

  const handleSave = async () => {
    if (!editor) return;

    try {
      setIsSaving(true);
      const html = editor.getHTML();
      
      // Sanitize before saving - preserve all classes including bismillah and center
      let sanitized = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'div', 'span', 'footer', 'html', 'head', 'body', 'style', 'meta', 'title'],
        ALLOWED_ATTR: ['class', 'dir', 'style', 'lang', 'charset', 'id'],
      });

      // Ensure bismillah is part of h1 title structure
      // If there's a separate paragraph with bismillah, move it into h1
      sanitized = sanitized.replace(
        /<h1[^>]*>([^<]*(?:عقد|إيجار)[^<]*)<\/h1>\s*<p[^>]*class="bismillah"[^>]*>([^<]*بسم الله[^<]*)<\/p>/gi,
        '<h1>$1<br><span class="bismillah">$2</span></h1>'
      );
      
      // Also handle if bismillah paragraph comes before h1
      sanitized = sanitized.replace(
        /<p[^>]*class="bismillah"[^>]*>([^<]*بسم الله[^<]*)<\/p>\s*<h1[^>]*>([^<]*(?:عقد|إيجار)[^<]*)<\/h1>/gi,
        '<h1>$2<br><span class="bismillah">$1</span></h1>'
      );
      
      // Ensure h1 with bismillah span has proper structure
      sanitized = sanitized.replace(
        /<h1[^>]*>([^<]*(?:عقد|إيجار)[^<]*)<br>([^<]*)<\/h1>/gi,
        (match, title, bismillah) => {
          // If bismillah doesn't have span wrapper, add it
          if (!bismillah.includes('<span class="bismillah"')) {
            return `<h1>${title}<br><span class="bismillah">${bismillah.replace(/<\/?strong>/g, '')}</span></h1>`;
          }
          return match;
        }
      );

      await contractApi.saveHTML(leaseId, sanitized);
      
      // Invalidate all contract-related queries to force refresh
      // This will trigger PDF regeneration when preview is accessed
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['contract-html', leaseId] }),
        queryClient.invalidateQueries({ queryKey: ['contract-pdf-preview', leaseId] }),
      ]);
      
      // Pre-fetch the updated PDF preview to ensure it's ready immediately
      try {
        await queryClient.refetchQueries({ queryKey: ['contract-pdf-preview', leaseId] });
      } catch (error) {
        console.error('Error refreshing PDF preview:', error);
        // Don't fail the save if PDF refresh fails
      }
      
      toast.success('تم حفظ العقد بنجاح', {
        description: 'تم حفظ التعديلات وتحديث PDF',
      });
      
      onSave?.();
    } catch (error) {
      console.error('Error saving contract:', error);
      toast.error('فشل في حفظ العقد', {
        description: error instanceof Error ? error.message : 'خطأ غير معروف',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-600" />
        <span className="mr-2 text-gray-600">جاري التحميل...</span>
      </div>
    );
  }

  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="border-b bg-white p-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={editor.isActive('bold') ? 'bg-gray-100' : ''}
            title="Bold"
          >
            <strong className="font-bold">B</strong>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={editor.isActive('italic') ? 'bg-gray-100' : ''}
            title="Italic"
          >
            <em className="italic">I</em>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={editor.isActive('heading', { level: 1 }) ? 'bg-gray-100' : ''}
            title="Heading 1"
          >
            H1
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={editor.isActive('heading', { level: 2 }) ? 'bg-gray-100' : ''}
            title="Heading 2"
          >
            H2
          </Button>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            size="default"
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg shadow-green-600/40 hover:shadow-green-700/50 border-2 border-green-600 hover:border-green-700 font-semibold min-w-[120px] cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 ml-2" />
                حفظ
              </>
            )}
          </Button>
          <Button 
            variant="outline" 
            onClick={onCancel}
            size="default"
            className="border-2 border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 hover:text-gray-900 shadow-sm hover:shadow-md font-semibold min-w-[120px] transition-all duration-200 cursor-pointer"
          >
            <X className="w-4 h-4 ml-2" />
            إلغاء
          </Button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-auto bg-white">
        <div className="max-w-[210mm] mx-auto bg-white shadow-lg min-h-[297mm]">
          <div className="p-8" style={{ color: '#000000' }}>
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>

      {/* Global styles for editor content */}
      <style jsx global>{`
        .ProseMirror {
          color: #000000 !important;
        }
        .ProseMirror p,
        .ProseMirror h1,
        .ProseMirror h2,
        .ProseMirror h3,
        .ProseMirror li,
        .ProseMirror div,
        .ProseMirror span {
          color: #000000 !important;
        }
        .ProseMirror:focus {
          outline: none;
        }
      `}</style>
    </div>
  );
}

