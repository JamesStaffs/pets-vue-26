export interface Pet {
  id: number
  name: string
  species: string
  adopted: boolean
}
export interface SponsorProfile {
  userId: number
  city: string
  newsletterSubscribed: boolean
}
export interface Sponsor {
  id: number
  name: string
  email: string
  role: 'sponsor' | 'admin'
  sponsorProfile: SponsorProfile
}
export interface ApiIssue {
  code?: string
  path?: (string | number)[]
  message: string
}
export interface ApiErrorBody {
  message?: string
  errors?: ApiIssue[]
  validation?: ApiIssue[]
}
