/**
 * Verification specification for Dirty Dozen payloads against firestore.rules.
 * Executed as contract checklist against Firestore Rules Emulator when available.
 */
export interface DirtyDozenCase {
  id: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  { id: 'DD-01', collection: '/settings/public', operation: 'update', expected: 'PERMISSION_DENIED', description: 'Unverified admin email spoof rejected' },
  { id: 'DD-02', collection: '/users/u1', operation: 'create', expected: 'PERMISSION_DENIED', description: 'Self-assigned admin role on user registration rejected' },
  { id: 'DD-03', collection: '/users/u1', operation: 'update', expected: 'PERMISSION_DENIED', description: 'Shadow field injection on user profile update rejected' },
  { id: 'DD-04', collection: '/users/u2', operation: 'get', expected: 'PERMISSION_DENIED', description: 'Cross-user PII read rejected' },
  { id: 'DD-05', collection: '/projects', operation: 'list', expected: 'PERMISSION_DENIED', description: 'Unpublished project list scraping rejected' },
  { id: 'DD-06', collection: '/projects/p1/private/access', operation: 'get', expected: 'PERMISSION_DENIED', description: 'Non-admin private URL read rejected' },
  { id: 'DD-07', collection: '/projects/missing/private/access', operation: 'create', expected: 'PERMISSION_DENIED', description: 'Orphaned private URL write rejected' },
  { id: 'DD-08', collection: '/enquiries', operation: 'list', expected: 'PERMISSION_DENIED', description: 'Blanket enquiry PII listing rejected' },
  { id: 'DD-09', collection: '/enquiries/e1', operation: 'create', expected: 'PERMISSION_DENIED', description: 'Enquiry creation with non-new status rejected' },
  { id: 'DD-10', collection: '/enquiries/e2', operation: 'create', expected: 'PERMISSION_DENIED', description: 'Oversized message payload (>2000 chars) rejected' },
  { id: 'DD-11', collection: '/agentLogs/' + 'x'.repeat(200), operation: 'create', expected: 'PERMISSION_DENIED', description: 'Oversized path ID poisoning rejected' },
  { id: 'DD-12', collection: '/agentLogs/l1', operation: 'create', expected: 'PERMISSION_DENIED', description: 'Spoofed userId on agent log creation rejected' },
];
