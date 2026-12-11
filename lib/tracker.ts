const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]']

export function trackerUrl(hostname = window.location.hostname): string {
  if (LOCAL_HOSTNAMES.includes(hostname)) {
    return process.env.NEXT_PUBLIC_LOCAL_TRACKER_URL || 'http://127.0.0.1:8787'
  }
  return process.env.NEXT_PUBLIC_TRACKER_URL || ''
}
