const ADMIN_SECRET = 'twinkle3-admin-secret';

export const adminUtils = {
    checkAndSetAdminMode(): boolean {
        const params = new URLSearchParams(window.location.search);
        const adminKey = params.get('admin_key');
        if (adminKey === ADMIN_SECRET) {
            localStorage.setItem('adminMode', 'true');
            return true;
        }
        return localStorage.getItem('adminMode') === 'true';
    },
    isAdminMode(): boolean {
        return localStorage.getItem('adminMode') === 'true';
    },
    disableAdminMode(): void {
        localStorage.removeItem('adminMode');
    }
};