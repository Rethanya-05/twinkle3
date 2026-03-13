import { useState, useEffect, useCallback } from 'react';
import { fetchAllStars } from '@/lib/supabase';
import type { Star } from '@/lib/supabase';
import { isAdminMode, getMyStarIds } from '@/lib/utils';
import NightSky from '@/components/NightSky';
import AddStarModal from '@/components/AddStarModal';
import MyStarsPanel from '@/components/MyStarsPanel';

export default function App() {
  const [stars, setStars] = useState<Star[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMyStars, setShowMyStars] = useState(false);
  const [myStarIds, setMyStarIds] = useState<Set<string>>(() => getMyStarIds());
  const admin = isAdminMode();

  useEffect(() => {
    fetchAllStars().then((data) => {
      setStars(data);
      setLoading(false);
    });
  }, []);

  const handleAdded = useCallback((star: Star) => {
    setStars((prev) => [star, ...prev]);
    setMyStarIds(getMyStarIds());
  }, []);

  const handleDelete = useCallback((id: string) => {
    setStars((prev) => prev.filter((s) => s.id !== id));
    setMyStarIds(getMyStarIds());
  }, []);

  const handleUpdate = useCallback((updated: Star) => {
    setStars((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  }, []);

  return (
    <div className="app-root">
      {/* Night sky */}
      {loading ? (
        <div className="loading-screen">
          <div className="loading-stars">✨ Loading the night sky...</div>
        </div>
      ) : (
        <NightSky
          stars={stars}
          isAdmin={admin}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />
      )}

      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">
          <span className="title-star">✦</span> Twinkle<span className="title-3">3</span>
        </h1>
        <p className="app-subtitle">A sky full of messages</p>
        {admin && <span className="admin-badge">🔐 Admin Mode</span>}
      </header>

      {/* Controls */}
      <div className="controls-bar">
        <button className="add-star-btn" onClick={() => setShowAddModal(true)}>
          ✨ Add Your Star
        </button>
        <button className="my-stars-btn" onClick={() => setShowMyStars((v) => !v)}>
          🌙 My Stars ({myStarIds.size})
        </button>
      </div>

      {/* Star count */}
      <div className="star-count-badge">
        {stars.length} star{stars.length !== 1 ? 's' : ''} in the sky
      </div>

      {/* My Stars panel */}
      {showMyStars && (
        <MyStarsPanel
          stars={stars}
          myStarIds={myStarIds}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
          onClose={() => setShowMyStars(false)}
        />
      )}

      {/* Add Star Modal */}
      {showAddModal && (
        <AddStarModal
          onClose={() => setShowAddModal(false)}
          onAdded={handleAdded}
        />
      )}
    </div>
  );
}
