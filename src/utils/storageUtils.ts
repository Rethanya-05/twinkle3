export const storageUtils = {
    getLikedStars(): Set<string> {
        const likedStars = localStorage.getItem('likedStars');
        return new Set(likedStars ? JSON.parse(likedStars) : []);
    },

    setLikedStar(starId: string): void {
        const likedStars = this.getLikedStars();
        likedStars.add(starId);
        localStorage.setItem('likedStars', JSON.stringify(Array.from(likedStars)));
    },

    removeLikedStar(starId: string): void {
        const likedStars = this.getLikedStars();
        likedStars.delete(starId);
        localStorage.setItem('likedStars', JSON.stringify(Array.from(likedStars)));
    },

    isStarLiked(starId: string): boolean {
        return this.getLikedStars().has(starId);
    },

    getUserStars(): string[] {
        const userStars = localStorage.getItem('userStars');
        return userStars ? JSON.parse(userStars) : [];
    },

    addUserStar(starId: string): void {
        const userStars = this.getUserStars();
        if (!userStars.includes(starId)) {
            userStars.push(starId);
            localStorage.setItem('userStars', JSON.stringify(userStars));
        }
    },

    removeUserStar(starId: string): void {
        const userStars = this.getUserStars();
        const filtered = userStars.filter(id => id !== starId);
        localStorage.setItem('userStars', JSON.stringify(filtered));
    },

    isAdminMode(): boolean {
        return localStorage.getItem('adminMode') === 'true';
    },

    setAdminMode(isAdmin: boolean): void {
        localStorage.setItem('adminMode', isAdmin ? 'true' : 'false');
    }
};