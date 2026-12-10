export function debounce(func, wait=250, immediate=true) {
  var timeout;
  return function() {
    var context = this, args = arguments;
    var later = function() {
      timeout = null;
      if (!immediate) func.apply(context, args);
    }
    var callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(context, args);
  }
}

export function human_filesize(size) {
    var i = Math.floor( Math.log(size) / Math.log(1024) );
    return ( size / Math.pow(1024, i) ).toFixed(2) * 1 + ' ' + ['B', 'KB', 'MB', 'GB', 'TB'][i];
}

// The post-login redirect target: only a URL on this site's own origin.
// Anything else (another site, a javascript: URL) goes to '/'.
export function safe_redirect(url, origin=window.location.origin) {
  try {
    var target = new URL(url, origin)
    // a path starting with // is protocol-relative once assigned to location.href
    if (target.origin === origin && !target.pathname.startsWith('//')) {
      return target.pathname + target.search + target.hash
    }
  } catch (e) {
    // not a URL
  }
  return '/'
}
