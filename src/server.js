const express = require("express");
const { randomUUID } = require("node:crypto");
const { readNotas, saveNotas } = require("./notasRepository");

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

app.get("/notas", async (request, response) => {
  try {
    const notas = await readNotas();
    response.json(notas);
  } catch (error) {
    response.status(500).json({ erro: "Nao foi possivel listar as notas." });
  }
});

app.get("/notas/:id", async (request, response) => {
  try {
    const notas = await readNotas();
    const nota = notas.find((item) => item.id === request.params.id);

    if (!nota) {
      response.status(404).json({ erro: "Nota nao encontrada." });
      return;
    }

    response.json(nota);
  } catch (error) {
    response.status(500).json({ erro: "Nao foi possivel buscar a nota." });
  }
});

app.post("/notas", async (request, response) => {
  try {
    const { titulo, conteudo } = request.body;

    if (!titulo || !conteudo) {
      response.status(400).json({ erro: "Titulo e conteudo sao obrigatorios." });
      return;
    }

    const agora = new Date().toISOString();
    const novaNota = {
      id: randomUUID(),
      titulo,
      conteudo,
      criadoEm: agora,
      atualizadoEm: agora
    };

    const notas = await readNotas();
    notas.push(novaNota);
    await saveNotas(notas);

    response.status(201).json(novaNota);
  } catch (error) {
    response.status(500).json({ erro: "Nao foi possivel criar a nota." });
  }
});

app.put("/notas/:id", async (request, response) => {
  try {
    const { titulo, conteudo } = request.body;

    if (!titulo || !conteudo) {
      response.status(400).json({ erro: "Titulo e conteudo sao obrigatorios." });
      return;
    }

    const notas = await readNotas();
    const notaIndex = notas.findIndex((item) => item.id === request.params.id);

    if (notaIndex === -1) {
      response.status(404).json({ erro: "Nota nao encontrada." });
      return;
    }

    const notaAtualizada = {
      ...notas[notaIndex],
      titulo,
      conteudo,
      atualizadoEm: new Date().toISOString()
    };

    notas[notaIndex] = notaAtualizada;
    await saveNotas(notas);

    response.json(notaAtualizada);
  } catch (error) {
    response.status(500).json({ erro: "Nao foi possivel atualizar a nota." });
  }
});

app.delete("/notas/:id", async (request, response) => {
  try {
    const notas = await readNotas();
    const notaIndex = notas.findIndex((item) => item.id === request.params.id);

    if (notaIndex === -1) {
      response.status(404).json({ erro: "Nota nao encontrada." });
      return;
    }

    const [notaRemovida] = notas.splice(notaIndex, 1);
    await saveNotas(notas);

    response.json({
      mensagem: "Nota excluida com sucesso.",
      nota: notaRemovida
    });
  } catch (error) {
    response.status(500).json({ erro: "Nao foi possivel excluir a nota." });
  }
});

app.listen(port, () => {
  console.log(`API de notas rodando na porta ${port}`);
});
