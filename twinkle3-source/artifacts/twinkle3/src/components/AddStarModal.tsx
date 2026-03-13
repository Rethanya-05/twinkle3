import { useState, useRef, useEffect } from 'react';
import { X, Pen, ImageIcon, Type } from 'lucide-react';
import { insertStar } from '@/lib/supabase';
import { addMyStarId } from '@/lib/utils';
import type { Star } from '@/lib/supabase';

type Mode = 'text' | 'image' | 'doodle';

interface AddStarModalProps {
  onClose: () => void;
  onAdded: (star: Star) => void;
}

export default function AddStarModal({ onClose, onAdded }: AddStarModalProps) {
  const [mode, setMode] = useState<Mode>('text');
  const [text, setText] = useState('');
  const [caption, setCaption] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [penColor, setPenColor] = useState('#ffffff');
  const [penSize, setPenSize] = useState(3);

  useEffect(() => {
    if (mode !== 'doodle' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0d0d2b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [mode]);

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return;
    e.preventDefault();
    drawingRef.current = true;
    lastPos.current = getPos(e, canvasRef.current);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawingRef.current || !canvasRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e, canvasRef.current);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  };

  const endDraw = () => { drawingRef.current = false; };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0d0d2b';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    let content = '';
    if (mode === 'text') {
      if (!text.trim()) { setError('Please write something!'); setLoading(false); return; }
      content = text.trim();
    } else if (mode === 'image') {
      if (!imagePreview) { setError('Please upload an image!'); setLoading(false); return; }
      content = imagePreview;
    } else {
      if (!canvasRef.current) { setLoading(false); return; }
      content = canvasRef.current.toDataURL('image/png');
    }

    const star = await insertStar({ type: mode, content, caption: caption.trim() || undefined });
    if (!star) {
      setError('Failed to save star. Check your Supabase setup.');
      setLoading(false);
      return;
    }

    addMyStarId(star.id);
    onAdded(star);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>
        <h2 className="modal-title">✨ Add Your Star</h2>

        {/* Mode selector */}
        <div className="mode-selector">
          {(['text', 'image', 'doodle'] as Mode[]).map((m) => (
            <button
              key={m}
              className={`mode-card ${mode === m ? 'mode-card-active' : ''}`}
              onClick={() => setMode(m)}
            >
              <span className="mode-card-icon">
                {m === 'text' ? <Type size={22} /> : m === 'image' ? <ImageIcon size={22} /> : <Pen size={22} />}
              </span>
              <span className="mode-card-label">
                {m === 'text' ? 'Write' : m === 'image' ? 'Upload Image' : 'Draw / Doodle'}
              </span>
            </button>
          ))}
        </div>

        {/* Content area */}
        <div className="modal-content-area">
          {mode === 'text' && (
            <textarea
              className="star-textarea"
              placeholder="Write your message to the stars..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              rows={5}
            />
          )}

          {mode === 'image' && (
            <div className="image-upload-area">
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
              {imagePreview ? (
                <div className="image-preview-wrap">
                  <img src={imagePreview} alt="preview" className="image-preview-img" />
                  <button className="image-clear-btn" onClick={() => setImagePreview(null)}>
                    <X size={14} /> Remove
                  </button>
                </div>
              ) : (
                <button className="image-upload-btn" onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon size={32} />
                  <span>Click to upload an image</span>
                </button>
              )}
              <input
                className="caption-input"
                placeholder="Optional caption..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>
          )}

          {mode === 'doodle' && (
            <div className="doodle-area">
              <div className="doodle-toolbar">
                <div className="pen-colors">
                  {['#ffffff', '#f43f5e', '#facc15', '#34d399', '#60a5fa', '#c084fc'].map((c) => (
                    <button
                      key={c}
                      className={`color-swatch ${penColor === c ? 'color-swatch-active' : ''}`}
                      style={{ background: c }}
                      onClick={() => setPenColor(c)}
                    />
                  ))}
                </div>
                <div className="pen-sizes">
                  {[2, 4, 8].map((s) => (
                    <button
                      key={s}
                      className={`size-btn ${penSize === s ? 'size-btn-active' : ''}`}
                      onClick={() => setPenSize(s)}
                    >
                      <span style={{ width: s * 3, height: s * 3, background: penColor, borderRadius: '50%', display: 'block' }} />
                    </button>
                  ))}
                </div>
                <button className="clear-btn" onClick={clearCanvas}>Clear</button>
              </div>
              <canvas
                ref={canvasRef}
                width={480}
                height={260}
                className="doodle-canvas"
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
              />
              <input
                className="caption-input"
                placeholder="Optional caption..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>
          )}
        </div>

        {error && <p className="modal-error">{error}</p>}

        <button className="submit-star-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Saving...' : '🌟 Place Star in the Sky'}
        </button>
      </div>
    </div>
  );
}
