// Em desenvolvimento (npm start), reaproveita a mesma lógica das funções
// serverless da Vercel para que /api/md e /api/image funcionem localmente.
const { handleApi, handleImage } = require('../api/_lib/proxy');

module.exports = function setupProxy(app) {
  app.use('/api/md', (req, res) => {
    // Dentro do app.use o Express remove o prefixo; restauramos para manter a mesma lógica.
    req.url = `/api/md${req.url}`;
    handleApi(req, res);
  });
  app.use('/api/image', (req, res) => handleImage(req, res));
};
