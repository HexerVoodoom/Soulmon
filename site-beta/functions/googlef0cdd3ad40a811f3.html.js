// Verificação do Google na raiz. Function porque o Pages redireciona (308) arquivo .html estático.
export const onRequest = () => new Response('google-site-verification: googlef0cdd3ad40a811f3.html', { headers: { 'content-type': 'text/html; charset=utf-8' } });
