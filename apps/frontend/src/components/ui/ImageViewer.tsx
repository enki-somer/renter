'use client';

import { Button } from '@/components/ui/button';
import { X, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

interface ImageViewerProps {
  imageUrl: string | null;
  alt?: string;
  onClose: () => void;
}

export default function ImageViewer({ imageUrl, alt = 'Image', onClose }: ImageViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset on image change
  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  }, [imageUrl]);

  // Handle keyboard escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Touch pinch zoom
  useEffect(() => {
    if (!imageRef.current) return;

    let initialDistance = 0;
    let initialZoom = 1;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        initialDistance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        );
        initialZoom = zoom;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const currentDistance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        );
        const scale = currentDistance / initialDistance;
        const newZoom = Math.max(0.5, Math.min(5, initialZoom * scale));
        setZoom(newZoom);
      }
    };

    const image = imageRef.current;
    image.addEventListener('touchstart', handleTouchStart);
    image.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      image.removeEventListener('touchstart', handleTouchStart);
      image.removeEventListener('touchmove', handleTouchMove);
    };
  }, [zoom]);

  // Mouse drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch drag
  const handleTouchStartDrag = (e: React.TouchEvent) => {
    if (zoom > 1 && e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMoveDrag = (e: React.TouchEvent) => {
    if (isDragging && zoom > 1 && e.touches.length === 1) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  };

  const handleTouchEndDrag = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  };

  const getImageUrl = (url: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    if (url.startsWith('/uploads/complaints')) {
      return url.replace('/uploads/complaints', '/api/uploads/complaints');
    }
    if (url.startsWith('/uploads/bills')) {
      return url.replace('/uploads/bills', '/api/uploads/bills');
    }
    if (url.startsWith('/uploads/expenses')) {
      return url.replace('/uploads/expenses', '/api/uploads/expenses');
    }
    return url;
  };

  if (!imageUrl) return null;

  const fullImageUrl = getImageUrl(imageUrl);

  return (
    <div
      className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-2 md:p-4"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        className="relative w-full h-full max-w-7xl max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Controls */}
        <div className="absolute top-2 left-2 right-2 z-20 flex items-center justify-between bg-black/50 backdrop-blur-md rounded-lg p-2 md:p-3">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
              className="text-white hover:bg-white/20 touch-target min-h-[44px] min-w-[44px]"
              disabled={zoom <= 0.5}
            >
              <ZoomOut className="w-5 h-5" />
            </Button>
            <span className="text-white text-sm font-medium px-2">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setZoom(Math.min(5, zoom + 0.25))}
              className="text-white hover:bg-white/20 touch-target min-h-[44px] min-w-[44px]"
              disabled={zoom >= 5}
            >
              <ZoomIn className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRotation((prev) => (prev + 90) % 360)}
              className="text-white hover:bg-white/20 touch-target min-h-[44px] min-w-[44px]"
            >
              <RotateCw className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetView}
              className="text-white hover:bg-white/20 touch-target min-h-[44px] text-xs md:text-sm"
            >
              إعادة تعيين
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20 touch-target min-h-[44px] min-w-[44px]"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>

        {/* Image Container */}
        <div
          className="flex-1 overflow-hidden flex items-center justify-center relative"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStartDrag}
          onTouchMove={handleTouchMoveDrag}
          onTouchEnd={handleTouchEndDrag}
          style={{ cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
        >
          <img
            ref={imageRef}
            src={fullImageUrl || ''}
            alt={alt}
            className="max-w-full max-h-full object-contain select-none"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
              transition: isDragging ? 'none' : 'transform 0.2s ease-out',
            }}
            draggable={false}
          />
        </div>

        {/* Mobile Instructions */}
        <div className="absolute bottom-2 left-2 right-2 z-20 bg-black/50 backdrop-blur-md rounded-lg p-2 text-center">
          <p className="text-white text-xs md:hidden">
            اضغط مرتين للتكبير • اسحب للتحريك • قرصة للتكبير/التصغير
          </p>
        </div>
      </div>
    </div>
  );
}



