export interface OwnedStationSummary {
  id: string;
  name: string;
  slug: string;
  status: string;
  managerRole: string;
}

export interface AuthUserDTO {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: 'LISTENER' | 'STATION_OWNER' | 'ADVERTISER' | 'ADMIN';
  status: string;
  stationOwnerId: string | null;
  organizationName: string | null;
  ownedStations: OwnedStationSummary[];
}
