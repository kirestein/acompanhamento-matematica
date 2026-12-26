// Acesso à planilha usada como banco de dados do app.
// Atenção: a gravação é feita por POSIÇÃO de coluna. Reordenar colunas nas abas
// Escolas ou Turmas quebra o cadastro.

export const SPREADSHEET_ID = "146PveT3YmaOlfuGvrMH5yjjEj0kRQtqr1bmNXcufAbw";

const SHEETS_API = "https://sheets.googleapis.com/v4/spreadsheets";

// Turmas padrão criadas para cada escola nova: 12 do fundamental e 9 do médio.
export const TURMAS_PADRAO = [
  { nome: "6A", etapa: "fundamental" },
  { nome: "6B", etapa: "fundamental" },
  { nome: "6C", etapa: "fundamental" },
  { nome: "7A", etapa: "fundamental" },
  { nome: "7B", etapa: "fundamental" },
  { nome: "7C", etapa: "fundamental" },
  { nome: "8A", etapa: "fundamental" },
  { nome: "8B", etapa: "fundamental" },
  { nome: "8C", etapa: "fundamental" },
  { nome: "9A", etapa: "fundamental" },
  { nome: "9B", etapa: "fundamental" },
  { nome: "9C", etapa: "fundamental" },
  { nome: "1EMA", etapa: "medio" },
  { nome: "1EMB", etapa: "medio" },
  { nome: "1EMC", etapa: "medio" },
  { nome: "2EMA", etapa: "medio" },
  { nome: "2EMB", etapa: "medio" },
  { nome: "2EMC", etapa: "medio" },
  { nome: "3EMA", etapa: "medio" },
  { nome: "3EMB", etapa: "medio" },
  { nome: "3EMC", etapa: "medio" },
];

let accessToken = null; // fica só na memória da aba

export function definirAccessToken(token) {
  accessToken = token;
}

async function anexarLinhas(range, linhas) {
  if (!accessToken) {
    throw new Error(
      "Sessão sem autorização de gravação. Saia e entre novamente aceitando o acesso à planilha.",
    );
  }
  const url =
    `${SHEETS_API}/${SPREADSHEET_ID}/values/${range}:append` +
    "?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS";
  const resposta = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + accessToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values: linhas }),
  });
  if (!resposta.ok) {
    throw new Error(
      `Falha ao gravar em ${range} (código ${resposta.status}). ` +
        "Se for 401 ou 403, saia e entre novamente aceitando a autorização de escrita.",
    );
  }
  return resposta.json();
}

/**
 * Grava uma escola em Escolas!A:I e as 21 turmas padrão em Turmas!A:D.
 * Colunas de Escolas: ID, Nome, Cidade, UF, Rede, Contato, Responsável, Período letivo, Criado em
 * Colunas de Turmas: id, escolaId, nome, etapa
 * @returns {Promise<string>} escolaId gerado (8 caracteres)
 */
export async function cadastrarEscola(dados) {
  const escolaId = crypto.randomUUID().slice(0, 8);
  const criadoEm = new Date().toISOString();

  const linhaEscola = [
    escolaId,
    dados.nome,
    dados.cidade,
    dados.uf,
    dados.rede,
    dados.contato,
    dados.responsavel,
    String(dados.periodoLetivo),
    criadoEm,
  ];

  const linhasTurmas = TURMAS_PADRAO.map((turma) => [
    `${escolaId}_${turma.nome}`,
    escolaId,
    turma.nome,
    turma.etapa,
  ]);

  await anexarLinhas("Escolas!A:I", [linhaEscola]);
  await anexarLinhas("Turmas!A:D", linhasTurmas);

  return escolaId;
}
