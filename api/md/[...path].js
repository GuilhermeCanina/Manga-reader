// Função serverless (Vercel): repassa /api/md/* para https://api.mangadex.org/*
const { handleApi } = require('../_lib/proxy');

module.exports = handleApi;
