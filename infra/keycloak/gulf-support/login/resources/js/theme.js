// Only validated visual preferences are read. These cookies are never authentication.
const preference=document.cookie.split(';').map(part=>part.trim()).find(part=>part.startsWith('myrlink_theme='))?.split('=')[1];
if(preference==='light'||preference==='dark')document.documentElement.dataset.theme=preference;
