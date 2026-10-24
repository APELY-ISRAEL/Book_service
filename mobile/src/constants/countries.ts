export interface DialCountry {
  code: string;
  name: string;
  dial: string;
  /** Example national number, shown as placeholder. */
  example: string;
}

export const DIAL_COUNTRIES: DialCountry[] = [
  { code: 'FR', name: 'France', dial: '+33', example: '6 12 34 56 78' },
  { code: 'TG', name: 'Togo', dial: '+228', example: '90 12 34 56' },
  { code: 'BE', name: 'Belgique', dial: '+32', example: '470 12 34 56' },
  { code: 'CH', name: 'Suisse', dial: '+41', example: '78 123 45 67' },
  { code: 'CI', name: "Côte d'Ivoire", dial: '+225', example: '07 12 34 56 78' },
  { code: 'SN', name: 'Sénégal', dial: '+221', example: '77 123 45 67' },
  { code: 'BJ', name: 'Bénin', dial: '+229', example: '01 90 12 34 56' },
  { code: 'CA', name: 'Canada', dial: '+1', example: '506 234 5678' },
];

export const DEFAULT_COUNTRY = DIAL_COUNTRIES[0];
