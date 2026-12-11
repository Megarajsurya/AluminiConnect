export function getDashboardPathForRole(role) {
  return role === 'alumni' ? '/alumni/dashboard' : '/student/dashboard'
}
