import { useState, useCallback } from 'react';
import { Heart, Trash2, Edit2, X, Check } from 'lucide-react';
import { Star, incrementLike, decrementLike, deleteStar, updateStar } from '@/lib/supabase';
import {
  getLikedStars,
  addLikedStar,
  removeLikedStar,
  getMyStarIds,
  removeMyStarId,
  cn,
} from '@/lib/utils';

interface StarNodeProps {
  star: Star;
  style: React.CSSProperties;
  isAdmin: boolean;
  onDelete: (id: string) => void;
  onUpdate: (updated: Star) => void;
}

export default function StarNode({ star, style, isAdmin, onDelete, onUpdate }: StarNodeProps) {
  const [liked, setLiked] = useState(() => getLikedStars().has(star.id));
  const [likeCount, setLikeCount] = useState(star.likes);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(star.content);
  const [editCaption, setEditCaption] = useState(star.caption ?? '');
  const [likeLoading, setLikeLoading] = useState(false);
  const isMine = getMyStarIds().has(star.id);

  const handleLike = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (likeLoading) return;
    setLikeLoading(true);
    if (liked) {
      const newCount = await decrementLike(star.id, likeCount);
      setLikeCount(newCount);
      setLiked(false);
      removeLikedStar(star.id);
    } else {
      const newCount = await incrementLike(star.id, likeCount);
      setLikeCount(newCount);
      setLiked(true);
      addLikedStar(star.id);
    }
    setLikeLoading(false);
  }, [liked, likeCount, likeLoading, star.id]);

  const handleDelete = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await deleteStar(star.id);
    if (ok) {
      removeMyStarId(star.id);
      onDelete(star.id);
    }
  }, [star.id, onDelete]);

  const handleSaveEdit = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = await updateStar(star.id, {
      content: editText,
      caption: editCaption || undefined,
    });
    if (updated) {
      onUpdate(updated);
      setEditing(false);
    }
  }, [star.id, editText, editCaption, onUpdate]);

  return (
    <div
      className="star-node"
      style={style}
      onClick={() => setExpanded((v) => !v)}
    >
      {/* Glow core */}
      <div className={cn('star-glow', star.type === 'text' ? 'star-text-glow' : star.type === 'image' ? 'star-image-glow' : 'star-doodle-glow')} />

      {/* Popup card */}
      {expanded && (
        <div
          className="star-popup"
          onClick={(e) => e.stopPropagation()}
        >
          <button className="star-popup-close" onClick={() => setExpanded(false)}>
            <X size={14} />
          </button>

          {editing ? (
            <div className="star-edit-form">
              {star.type === 'text' ? (
                <textarea
                  className="star-edit-textarea"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  rows={4}
                />
              ) : (
                <div>
                  {star.type === 'image' ? (
                    <img src={editText} alt="star" className="star-popup-media" />
                  ) : (
                    <img src={editText} alt="doodle" className="star-popup-media" />
                  )}
                  <input
                    className="star-edit-caption"
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                    placeholder="Caption..."
                  />
                </div>
              )}
              <div className="star-edit-actions">
                <button className="star-btn-save" onClick={handleSaveEdit}><Check size={14} /> Save</button>
                <button className="star-btn-cancel" onClick={() => setEditing(false)}><X size={14} /> Cancel</button>
              </div>
            </div>
          ) : (
            <div className="star-popup-content">
              {star.type === 'text' && (
                <p className="star-popup-text">{star.content}</p>
              )}
              {(star.type === 'image' || star.type === 'doodle') && (
                <img src={star.content} alt={star.caption ?? 'star'} className="star-popup-media" />
              )}
              {star.caption && <p className="star-popup-caption">{star.caption}</p>}
            </div>
          )}

          <div className="star-popup-footer">
            <button
              className={cn('like-btn', liked ? 'liked' : '')}
              onClick={handleLike}
              disabled={likeLoading}
              aria-label={liked ? 'Unlike' : 'Like'}
            >
              {liked ? (
                <Heart size={16} fill="#f43f5e" color="#f43f5e" />
              ) : (
                <Heart size={16} />
              )}
              <span>{likeCount}</span>
            </button>

            {isMine && !editing && (
              <button className="edit-btn" onClick={(e) => { e.stopPropagation(); setEditing(true); }}>
                <Edit2 size={14} />
              </button>
            )}

            {(isAdmin || isMine) && (
              <button className="delete-btn" onClick={handleDelete}>
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
