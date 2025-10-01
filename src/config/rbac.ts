// RBAC权限控制
type Role = 'admin' | 'operator' | 'viewer'

export class RBACService {
  private roles: Record<string, Role> = {}
  private permissions = {
    admin: ['read', 'write', 'delete'],
    operator: ['read', 'write'],
    viewer: ['read']
  }

  assignRole(user: string, role: Role) {
    this.roles[user] = role
  }

  checkPermission(user: string, action: string): boolean {
    const role = this.roles[user]
    return role ? this.permissions[role].includes(action) : false
  }

  getAuditLog() {
    return Object.entries(this.roles)
  }
}