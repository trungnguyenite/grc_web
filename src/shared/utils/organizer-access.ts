import type { Profile } from "@shared-types/auth";

/**
 * Checks if a user has access to organizer-specific features
 * @param profile - User profile containing teams information
 * @returns true if user has teams (organizer access), false otherwise
 */
export const hasOrganizerAccess = (profile: Profile | null | undefined): boolean => {
  // Superusers always have access
  if (profile?.is_superuser) {
    return true;
  }

  // Check if user has any teams (which means they're assigned to an organizer)
  return Boolean(profile?.teams && profile.teams.length > 0);
};

/**
 * Gets the organizer IDs that the user has access to
 * @param profile - User profile containing teams information
 * @returns Array of organizer IDs the user belongs to
 */
export const getUserOrganizerIds = (profile: Profile | null | undefined): number[] => {
  if (!profile?.teams) {
    return [];
  }

  return profile.teams.map(team => team.organizer_id);
};

/**
 * Checks if the current URL requires organizer access
 * @param pathname - Current URL pathname
 * @returns true if the URL contains organizer-specific paths
 */
export const requiresOrganizerAccess = (pathname: string): boolean => {
  return pathname.includes("/organizer/") || 
         pathname.includes("/organizers/") ||
         // Add other organizer-specific paths that require access
         Boolean(pathname.match(/\/api\/v1\/organizers\/\d+\//));
};