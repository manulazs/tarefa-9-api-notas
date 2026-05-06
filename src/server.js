const express = require("express");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (request, response) => {
  response.json({
    mensagem: "API de notas online",
    rotas: {
      health: "/health",
      notas: "/notas"
    }
  });
});

app.get("/health", (request, response) => {
  response.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`API de notas rodando na porta ${port}`);
});
