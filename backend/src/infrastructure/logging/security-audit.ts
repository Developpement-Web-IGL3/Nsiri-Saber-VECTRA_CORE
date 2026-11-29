type SecurityEvent =
  | { event: 'auth.login.succeeded'; role: string }
  | {
      event: 'auth.login.failed';
      reason: 'invalid_credentials' | 'inactive_account' | 'inactive_company';
    }
  | { event: 'auth.registration.created'; role: string }
  | { event: 'admin.company.created' }
  | {
      event: 'admin.user.updated';
      changedFields: Array<'role' | 'status'>;
    }
  | {
      event: 'team.member.status_updated';
      status: 'ACTIF' | 'SUSPENDU';
    };

export function logSecurityEvent(details: SecurityEvent): void {
  console.info(JSON.stringify({ level: 'info', ...details }));
}
