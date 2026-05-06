const express = require("express");
const cors = require("cors");
const { randomUUID } = require("node:crypto");
const { readNotas, saveNotas } = require("./notasRepository");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

function normalizarEntradaNota(body) {
  const titulo = typeof body?.titulo === "string" ? body.titulo.trim() : "";
  const conteudo = typeof body?.conteudo === "string" ? body.conteudo.trim() : "";

  if (!titulo || !conteudo) {
    return null;
  }

  return { titulo, conteudo };
}

function enviarErroInterno(response, mensagem, error) {
  console.error(error);
  response.status(500).json({ erro: mensagem });
}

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
    enviarErroInterno(response, "Nao foi possivel listar as notas.", error);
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
    enviarErroInterno(response, "Nao foi possivel buscar a nota.", error);
  }
});

app.post("/notas", async (request, response) => {
  try {
    const dadosNota = normalizarEntradaNota(request.body);

    if (!dadosNota) {
      response.status(400).json({ erro: "Titulo e conteudo sao obrigatorios." });
      return;
    }

    const agora = new Date().toISOString();
    const novaNota = {
      id: randomUUID(),
      titulo: dadosNota.titulo,
      conteudo: dadosNota.conteudo,
      criadoEm: agora,
      atualizadoEm: agora
    };

    const notas = await readNotas();
    notas.push(novaNota);
    await saveNotas(notas);

    response.status(201).json(novaNota);
  } catch (error) {
    enviarErroInterno(response, "Nao foi possivel criar a nota.", error);
  }
});

app.put("/notas/:id", async (request, response) => {
  try {
    const dadosNota = normalizarEntradaNota(request.body);

    if (!dadosNota) {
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
      titulo: dadosNota.titulo,
      conteudo: dadosNota.conteudo,
      atualizadoEm: new Date().toISOString()
    };

    notas[notaIndex] = notaAtualizada;
    await saveNotas(notas);

    response.json(notaAtualizada);
  } catch (error) {
    enviarErroInterno(response, "Nao foi possivel atualizar a nota.", error);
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
    enviarErroInterno(response, "Nao foi possivel excluir a nota.", error);
  }
});

app.use((request, response) => {
  response.status(404).json({ erro: "Rota nao encontrada." });
});

app.use((error, request, response, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    response.status(400).json({ erro: "JSON invalido no corpo da requisicao." });
    return;
  }

  console.error(error);
  response.status(500).json({ erro: "Erro interno do servidor." });
});

app.listen(port, () => {
  console.log(`API de notas rodando na porta ${port}`);
});
