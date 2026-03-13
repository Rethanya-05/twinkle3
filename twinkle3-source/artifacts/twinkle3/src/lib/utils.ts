import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getUserId(): string {
  let id = localStorage.getItem('twinkle3_user_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('twinkle3_user_id', id);
  }
  return id;
}

export function getLikedStars(): Set<string> {
  const raw = localStorage.getItem('twinkle3_liked_stars');
  if (!raw) return new Set();
  try {
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

export function addLikedStar(id: string): void {
  const liked = getLikedStars();
  liked.add(id);
  localStorage.setItem('twinkle3_liked_stars', JSON.stringify([...liked]));
}

export function removeLikedStar(id: string): void {
  const liked = getLikedStars();
  liked.delete(id);
  localStorage.setItem('twinkle3_liked_stars', JSON.stringify([...liked]));
}

export function getMyStarIds(): Set<string> {
  const raw = localStorage.getItem('twinkle3_my_stars');
  if (!raw) return new Set();
  try {
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

export function addMyStarId(id: string): void {
  const mine = getMyStarIds();
  mine.add(id);
  localStorage.setItem('twinkle3_my_stars', JSON.stringify([...mine]));
}

export function removeMyStarId(id: string): void {
  const mine = getMyStarIds();
  mine.delete(id);
  localStorage.setItem('twinkle3_my_stars', JSON.stringify([...mine]));
}

export function isAdminMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  if (params.get('admin_key') === 'twinkle3-admin-secret') {
    localStorage.setItem('twinkle3_admin', '1');
    return true;
  }
  return localStorage.getItem('twinkle3_admin') === '1';
}

export function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}
