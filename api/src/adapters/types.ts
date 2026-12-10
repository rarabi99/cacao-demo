// Implements: SW-ARC-02 — external services behind interfaces.
export interface WeatherAdapter { forecast(destination: string): number | undefined }
export interface OriginRecord { id: string; country: string; sharePercent: number; verified: boolean; verifiedAt: string | null }
export interface OriginAdapter { originsOf(batch: string): OriginRecord[] }
