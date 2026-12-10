// Função serverless (Vercel): repassa /api/md/* para https://api.mangadex.org/*
// O vercel.json reescreve /api/md/<caminho> para /api/md?path=<caminho>.
const { handleApi } = require('./_lib/proxy');

module.exports = handleApi;
