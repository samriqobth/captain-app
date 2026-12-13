/** The server serializes spatial Points as GeoJSON: longitude, latitude. */
export function parseTrackingCoordinates(value: unknown): { latitude: number; longitude: number } | null {
    if (!Array.isArray(value) || value.length < 2) return null;
    const toNumber = (input: unknown) => typeof input === 'number' || (typeof input === 'string' && input.trim()) ? Number(input) : NaN;
    const longitude = toNumber(value[0]);
    const latitude = toNumber(value[1]);
    return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}
