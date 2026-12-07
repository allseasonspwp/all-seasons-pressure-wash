export function onRequest({request, next}) {
  const url = new URL(request.url);
  if (url.hostname !== 'www.allseasonspressurewash.com') return next();
  url.protocol = 'https:';
  url.hostname = 'allseasonspressurewash.com';
  return Response.redirect(url.toString(), 308);
}
