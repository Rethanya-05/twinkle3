import { useState } from 'react';
import { X, Heart, Edit2, Trash2, Check } from 'lucide-react';
import type { Star } from '@/lib/supabase';
import { deleteStar, updateStar } from '@/lib/supabase';
import { getLikedStars, removeMyStarId } from '@/lib/utils';

interface MyStarsPanelProps {
  stars: Star[];
  myStarIds: Set<string>;
  onDelete: (id: string) => void;
  onUpdate: (updated: Star) => void;
  onClose: () => void;
}

export default function MyStarsPanel({ stars, myStarIds, onDelete, onUpdate, onClose }: MyStarsPanelProps) {
  const myStars = stars.filter((s) => myStarIds.has(s.id));
  const liked = getLikedStars();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editCaption, setEditCaption] = useState('');

  const handleStartEdit = (star: Star) => {
    setEditingId(star.id);
    setEditText(star.content);
    setEditCaption(star.caption ?? '');
  };

  const handleSaveEdit = async (star: Star) => {
    const updated = await updateStar(star.id, {
      content: editText,
      caption: editCaption || undefined,
    });
    if (updated) {
      onUpdate(updated);
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await deleteStar(id);
    if (ok) {
      removeMyStarId(id);
      onDelete(id);
    }
  };

  return (
    <div className="my-stars-panel">
      <div className="my-stars-header">
        <span className="my-stars-title">🌙 My Stars</span>
        <button className="my-stars-close" onClick={onClose}><X size={18} /></button>
      </div>

      {myStars.length === 0 ? (
        <div className="my-stars-empty">
          <p>You haven't added any stars yet!</p>
          <p className="my-stars-empty-hint">Click the ✨ button to add your first star.</p>
        </div>
      ) : (
        <div className="my-stars-list">
          {myStars.map((star) => (
            <div key={star.id} className="my-star-item">
              {editingId === star.id ? (
                <div className="my-star-edit">
                  {star.type === 'text' ? (
                    <textarea
                      className="my-star-edit-textarea"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={3}
                    />
                  ) : (
                    <>
                      <img src={editText} alt="star" className="my-star-media" />
                      <input
                        className="my-star-edit-caption"
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        placeholder="Caption..."
                      />
                    </>
                  )}
                  <div className="my-star-edit-actions">
                    <button className="star-btn-save" onClick={() => handleSaveEdit(star)}>
                      <Check size={12} /> Save
                    </button>
                    <button className="star-btn-cancel" onClick={() => setEditingId(null)}>
                      <X size={12} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="my-star-view">
                  <div className="my-star-badge">
                    {star.type === 'text' ? '✍️ Text' : star.type === 'image' ? '🖼️ Image' : '🎨 Doodle'}
                  </div>
                  {star.type === 'text' ? (
                    <p className="my-star-text">{star.content}</p>
                  ) : (
                    <>
                      <img src={star.content} alt={star.caption ?? 'star'} className="my-star-media" />
                      {star.caption && <p className="my-star-caption">{star.caption}</p>}
                    </>
                  )}
                  <div className="my-star-footer">
                    <span className="my-star-likes">
                      <Heart size={12} fill={liked.has(star.id) ? '#f43f5e' : 'none'} color={liked.has(star.id) ? '#f43f5e' : 'currentColor'} />
                      {star.likes}
                    </span>
                    <button className="edit-btn" onClick={() => handleStartEdit(star)}>
                      <Edit2 size={12} />
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(star.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
