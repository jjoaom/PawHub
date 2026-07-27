import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonTitle,
  IonContent,
  IonRange,
  IonIcon,
} from '@ionic/react';
import { closeOutline, checkmarkOutline, removeOutline, addOutline } from 'ionicons/icons';

interface ImageCropperModalProps {
  isOpen: boolean;
  imageFile: File | null;
  onCancel: () => void;
  onConfirm: (file: File) => void;
  /** Tamanho (em px) da área de recorte exibida e do arquivo final (quadrado) */
  outputSize?: number;
}

// Tamanho da área de recorte visível na tela (viewport quadrado)
const VIEWPORT = 280;

const ImageCropperModal: React.FC<ImageCropperModalProps> = ({
  isOpen,
  imageFile,
  onCancel,
  onConfirm,
  outputSize = 800,
}) => {
  const [srcUrl, setSrcUrl] = useState<string>('');
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const imgRef = useRef<HTMLImageElement>(null);
  const draggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  // Carrega o arquivo selecionado e prepara a imagem
  useEffect(() => {
    if (!isOpen || !imageFile) return;

    const url = URL.createObjectURL(imageFile);
    setSrcUrl(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    return () => URL.revokeObjectURL(url);
  }, [isOpen, imageFile]);

  const baseScale = useCallback(() => {
    if (!naturalSize.width || !naturalSize.height) return 1;
    return Math.max(VIEWPORT / naturalSize.width, VIEWPORT / naturalSize.height);
  }, [naturalSize]);

  const getDisplaySize = useCallback(
    (currentZoom: number) => {
      const scale = baseScale() * currentZoom;
      return {
        width: naturalSize.width * scale,
        height: naturalSize.height * scale,
        scale,
      };
    },
    [baseScale, naturalSize]
  );

  const clampOffset = useCallback(
    (x: number, y: number, currentZoom: number) => {
      const { width, height } = getDisplaySize(currentZoom);
      const minX = Math.min(0, VIEWPORT - width);
      const minY = Math.min(0, VIEWPORT - height);
      return {
        x: Math.min(0, Math.max(minX, x)),
        y: Math.min(0, Math.max(minY, y)),
      };
    },
    [getDisplaySize]
  );

  const handleImageLoad = () => {
    const el = imgRef.current;
    if (!el) return;
    const width = el.naturalWidth;
    const height = el.naturalHeight;
    setNaturalSize({ width, height });

    // Centraliza a imagem no viewport ao carregar
    const scale = Math.max(VIEWPORT / width, VIEWPORT / height);
    const dispW = width * scale;
    const dispH = height * scale;
    setOffset({ x: (VIEWPORT - dispW) / 2, y: (VIEWPORT - dispH) / 2 });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    setIsDragging(true);
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    draggingRef.current = false;
    setIsDragging(false);
    try {
      (e.target as Element).releasePointerCapture(e.pointerId);
    } catch {
      /* ignora */
    }
  };

  const handleZoomChange = (value: number) => {
    setZoom(value);
    setOffset((prev) => clampOffset(prev.x, prev.y, value));
  };

  const handleConfirm = () => {
    const el = imgRef.current;
    if (!el || !naturalSize.width) return;

    setSaving(true);

    const { scale } = getDisplaySize(zoom);
    const sx = -offset.x / scale;
    const sy = -offset.y / scale;
    const sSize = VIEWPORT / scale;

    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setSaving(false);
      return;
    }

    ctx.drawImage(el, sx, sy, sSize, sSize, 0, 0, outputSize, outputSize);

    canvas.toBlob(
      (blob) => {
        setSaving(false);
        if (!blob) return;
        const baseName = (imageFile?.name || 'foto').replace(/\.[^.]+$/, '');
        const finalFile = new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
        onConfirm(finalFile);
      },
      'image/jpeg',
      0.9
    );
  };

  const display = getDisplaySize(zoom);

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onCancel}>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onCancel}>
              <IonIcon icon={closeOutline} slot="icon-only" />
            </IonButton>
          </IonButtons>
          <IonTitle>Ajustar foto</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleConfirm} disabled={saving || !naturalSize.width} strong>
              {saving ? '...' : 'Usar foto'}
              {!saving && <IonIcon icon={checkmarkOutline} slot="end" />}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
            paddingTop: '12px',
          }}
        >
          <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', margin: 0 }}>
            Arraste para posicionar e use o controle abaixo para dar zoom.
          </p>

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              position: 'relative',
              width: `${VIEWPORT}px`,
              height: `${VIEWPORT}px`,
              borderRadius: '16px',
              overflow: 'hidden',
              background: '#111',
              touchAction: 'none',
              cursor: 'grab',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {srcUrl && (
              // eslint-disable-next-line jsx-a11y/alt-text
              <img
                ref={imgRef}
                src={srcUrl}
                onLoad={handleImageLoad}
                draggable={false}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: `${display.width}px`,
                  height: `${display.height}px`,
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(${offset.x}px, ${offset.y}px)`,
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* Grid de enquadramento (regra dos terços) - visível só durante o arraste */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                opacity: isDragging ? 1 : 0,
                transition: 'opacity 0.15s ease',
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.55) 1px, transparent 1px),' +
                  'linear-gradient(to bottom, rgba(255,255,255,0.55) 1px, transparent 1px)',
                backgroundSize: `${VIEWPORT / 3}px ${VIEWPORT / 3}px`,
              }}
            />

            {/* Guia quadrada indicando o enquadramento final */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                border: '2px solid rgba(255,255,255,0.85)',
                borderRadius: '14px',
              }}
            />
          </div>

          <div style={{ width: `${VIEWPORT}px`, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <IonIcon icon={removeOutline} color="medium" />
            <IonRange
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onIonInput={(e: any) => handleZoomChange(Number(e.detail.value))}
              style={{ flex: 1 }}
            />
            <IonIcon icon={addOutline} color="medium" />
          </div>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default ImageCropperModal;