import { describe, it, expect } from 'vitest';
import { hasOrganizerAccess, getUserOrganizerIds, requiresOrganizerAccess } from '../organizer-access';
import type { Profile } from '@shared-types/auth';

describe('organizer-access utility functions', () => {
  describe('hasOrganizerAccess', () => {
    it('returns true for superuser regardless of teams', () => {
      const superuserProfile: Profile = {
        id: 1,
        fullname: 'Super User',
        email: 'super@example.com',
        is_superuser: true,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [],
      };

      expect(hasOrganizerAccess(superuserProfile)).toBe(true);
    });

    it('returns true for superuser with empty teams array', () => {
      const superuserProfile: Profile = {
        id: 1,
        fullname: 'Super User',
        email: 'super@example.com',
        is_superuser: true,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [],
      };

      expect(hasOrganizerAccess(superuserProfile)).toBe(true);
    });

    it('returns true for non-superuser with teams', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 1 },
          { id: 2, name: 'Team B', organizer_id: 2 },
        ],
      };

      expect(hasOrganizerAccess(userProfile)).toBe(true);
    });

    it('returns true for non-superuser with single team', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 1 },
        ],
      };

      expect(hasOrganizerAccess(userProfile)).toBe(true);
    });

    it('returns false for non-superuser with empty teams array', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [],
      };

      expect(hasOrganizerAccess(userProfile)).toBe(false);
    });

    it('returns false for non-superuser with undefined teams', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: undefined,
      };

      expect(hasOrganizerAccess(userProfile)).toBe(false);
    });

    it('returns false for null profile', () => {
      expect(hasOrganizerAccess(null)).toBe(false);
    });

    it('returns false for undefined profile', () => {
      expect(hasOrganizerAccess(undefined)).toBe(false);
    });

    it('handles profile with missing is_superuser field', () => {
      const profileWithoutSuperuser = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 1 },
        ],
      } as Profile;

      expect(hasOrganizerAccess(profileWithoutSuperuser)).toBe(true);
    });

    it('handles falsy is_superuser field correctly', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 1 },
        ],
      };

      expect(hasOrganizerAccess(userProfile)).toBe(true);
    });
  });

  describe('getUserOrganizerIds', () => {
    it('returns array of organizer IDs from teams', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 1 },
          { id: 2, name: 'Team B', organizer_id: 2 },
          { id: 3, name: 'Team C', organizer_id: 1 }, // Duplicate organizer_id
        ],
      };

      expect(getUserOrganizerIds(userProfile)).toEqual([1, 2, 1]);
    });

    it('returns single organizer ID for single team', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 5 },
        ],
      };

      expect(getUserOrganizerIds(userProfile)).toEqual([5]);
    });

    it('returns empty array for empty teams', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [],
      };

      expect(getUserOrganizerIds(userProfile)).toEqual([]);
    });

    it('returns empty array for undefined teams', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: undefined,
      };

      expect(getUserOrganizerIds(userProfile)).toEqual([]);
    });

    it('returns empty array for null profile', () => {
      expect(getUserOrganizerIds(null)).toEqual([]);
    });

    it('returns empty array for undefined profile', () => {
      expect(getUserOrganizerIds(undefined)).toEqual([]);
    });

    it('handles teams with zero organizer_id', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 0 },
          { id: 2, name: 'Team B', organizer_id: 1 },
        ],
      };

      expect(getUserOrganizerIds(userProfile)).toEqual([0, 1]);
    });

    it('handles teams with negative organizer_id', () => {
      const userProfile: Profile = {
        id: 2,
        fullname: 'Regular User',
        email: 'user@example.com',
        is_superuser: false,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: -1 },
          { id: 2, name: 'Team B', organizer_id: 1 },
        ],
      };

      expect(getUserOrganizerIds(userProfile)).toEqual([-1, 1]);
    });

    it('works with superuser profile', () => {
      const superuserProfile: Profile = {
        id: 1,
        fullname: 'Super User',
        email: 'super@example.com',
        is_superuser: true,
        is_active: true,
        date_joined: '2024-01-01',
        last_login: '2024-01-01',
        teams: [
          { id: 1, name: 'Team A', organizer_id: 1 },
          { id: 2, name: 'Team B', organizer_id: 2 },
        ],
      };

      expect(getUserOrganizerIds(superuserProfile)).toEqual([1, 2]);
    });
  });

  describe('requiresOrganizerAccess', () => {
    it('returns true for /organizer/ path', () => {
      expect(requiresOrganizerAccess('/organizer/dashboard')).toBe(true);
      expect(requiresOrganizerAccess('/app/organizer/settings')).toBe(true);
      expect(requiresOrganizerAccess('/organizer/')).toBe(true);
    });

    it('returns true for /organizers/ path', () => {
      expect(requiresOrganizerAccess('/organizers/list')).toBe(true);
      expect(requiresOrganizerAccess('/app/organizers/create')).toBe(true);
      expect(requiresOrganizerAccess('/organizers/')).toBe(true);
    });

    it('returns true for API organizer paths with numeric ID', () => {
      expect(requiresOrganizerAccess('/api/v1/organizers/1/')).toBe(true);
      expect(requiresOrganizerAccess('/api/v1/organizers/123/')).toBe(true);
      expect(requiresOrganizerAccess('/api/v1/organizers/9999/')).toBe(true);
    });

    it('returns true for any path containing /organizers/', () => {
      expect(requiresOrganizerAccess('/api/v1/organizers/')).toBe(true); // Contains "/organizers/"
      expect(requiresOrganizerAccess('/api/v1/organizers/abc/')).toBe(true); // Contains "/organizers/"
      expect(requiresOrganizerAccess('/api/v1/organizers/create/')).toBe(true); // Contains "/organizers/"
    });

    it('returns false for non-organizer paths', () => {
      expect(requiresOrganizerAccess('/dashboard')).toBe(false);
      expect(requiresOrganizerAccess('/users')).toBe(false);
      expect(requiresOrganizerAccess('/settings')).toBe(false);
      expect(requiresOrganizerAccess('/profile')).toBe(false);
      expect(requiresOrganizerAccess('/login')).toBe(false);
    });

    it('returns false for paths that contain organizer but do not match patterns', () => {
      expect(requiresOrganizerAccess('/my-organizer-tool')).toBe(false);
      expect(requiresOrganizerAccess('/organizer-management')).toBe(false);
      expect(requiresOrganizerAccess('/teams-organizers')).toBe(false);
    });

    it('returns false for empty pathname', () => {
      expect(requiresOrganizerAccess('')).toBe(false);
    });

    it('returns false for root path', () => {
      expect(requiresOrganizerAccess('/')).toBe(false);
    });

    it('handles case sensitivity correctly', () => {
      expect(requiresOrganizerAccess('/ORGANIZER/dashboard')).toBe(false);
      expect(requiresOrganizerAccess('/Organizers/list')).toBe(false);
      expect(requiresOrganizerAccess('/API/V1/organizers/1/')).toBe(true); // Contains "/organizers/"
    });

    it('handles complex nested paths', () => {
      expect(requiresOrganizerAccess('/app/admin/organizer/settings/users')).toBe(true);
      expect(requiresOrganizerAccess('/dashboard/organizers/123/edit')).toBe(true);
      expect(requiresOrganizerAccess('/api/v1/organizers/456/teams/789')).toBe(true);
    });

    it('handles query parameters and fragments', () => {
      expect(requiresOrganizerAccess('/organizer/dashboard?tab=settings')).toBe(true);
      expect(requiresOrganizerAccess('/organizers/list#section-1')).toBe(true);
      expect(requiresOrganizerAccess('/api/v1/organizers/123/?format=json')).toBe(true);
    });

    it('handles multiple occurrences of organizer in path', () => {
      expect(requiresOrganizerAccess('/organizer/sub/organizer/page')).toBe(true);
      expect(requiresOrganizerAccess('/organizers/list/organizers/detail')).toBe(true);
    });

    it('validates that paths with /organizers/ always return true', () => {
      // Numeric IDs
      expect(requiresOrganizerAccess('/api/v1/organizers/1/')).toBe(true);
      expect(requiresOrganizerAccess('/api/v1/organizers/10/')).toBe(true);
      expect(requiresOrganizerAccess('/api/v1/organizers/999/')).toBe(true);
      
      // Non-numeric IDs also return true because they contain "/organizers/"
      expect(requiresOrganizerAccess('/api/v1/organizers/a/')).toBe(true); // Contains "/organizers/"
      expect(requiresOrganizerAccess('/api/v1/organizers/1a/')).toBe(true); // Contains "/organizers/"
      expect(requiresOrganizerAccess('/api/v1/organizers/01/')).toBe(true); // Leading zeros are valid
    });

    it('handles edge case with special characters', () => {
      expect(requiresOrganizerAccess('/organizer-test')).toBe(false);
      expect(requiresOrganizerAccess('/organizer_test')).toBe(false);
      expect(requiresOrganizerAccess('/organizer.test')).toBe(false);
      expect(requiresOrganizerAccess('/organizer/test')).toBe(true);
    });

    it('handles paths that partially match but are not exact', () => {
      expect(requiresOrganizerAccess('/organizer-dashboard')).toBe(false);
      expect(requiresOrganizerAccess('/organizers-list')).toBe(false);
      expect(requiresOrganizerAccess('/my-organizer/')).toBe(false);
      expect(requiresOrganizerAccess('/sub-organizers/')).toBe(false);
    });

    it('tests regex pattern matching specifically', () => {
      // Test that the regex component works independently
      const testRegex = /\/api\/v1\/organizers\/\d+\//;
      
      expect(testRegex.test('/api/v1/organizers/123/')).toBe(true);
      expect(testRegex.test('/api/v1/organizers/1/')).toBe(true);
      expect(testRegex.test('/api/v1/organizers/999999/')).toBe(true);
      expect(testRegex.test('/api/v1/organizers/0/')).toBe(true);
      
      expect(testRegex.test('/api/v1/organizers/abc/')).toBe(false);
      expect(testRegex.test('/api/v1/organizers/')).toBe(false);
      expect(testRegex.test('/api/v1/organizers/123')).toBe(false); // Missing trailing slash
      expect(testRegex.test('api/v1/organizers/123/')).toBe(false); // Missing leading slash
    });

    it('handles null, undefined, and empty string inputs safely', () => {
      expect(() => requiresOrganizerAccess('')).not.toThrow();
      expect(requiresOrganizerAccess('')).toBe(false);
      
      // These would throw in runtime but are typed to prevent such calls
      // Testing for documentation purposes
    });

    it('handles very long pathnames', () => {
      const longPath = '/very/long/path/with/many/segments/organizer/and/more/segments/here';
      expect(requiresOrganizerAccess(longPath)).toBe(true);
      
      const longPathWithoutOrganizer = '/very/long/path/with/many/segments/but/no/matching/patterns/here';
      expect(requiresOrganizerAccess(longPathWithoutOrganizer)).toBe(false);
    });

    it('handles Unicode and special characters in paths', () => {
      expect(requiresOrganizerAccess('/organizer/ユーザー')).toBe(true);
      expect(requiresOrganizerAccess('/organizers/测试')).toBe(true);
      expect(requiresOrganizerAccess('/органайзер/test')).toBe(false); // Different script
      expect(requiresOrganizerAccess('/organizer/test?param=value&other=123')).toBe(true);
    });
  });
});