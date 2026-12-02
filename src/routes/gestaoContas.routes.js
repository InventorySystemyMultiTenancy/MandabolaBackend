import express from "express";
import { autenticar, autorizarPermissao, autorizarRole } from "../middlewares/auth.js";
import {
  alertasContas,
  arquivarContaBancaria,
  atualizarConta,
  atualizarContaBancaria,
  atualizarLancamento,
  cancelarConta,
  criarContaBancaria,
  criarContas,
  criarLancamento,
  excluirConta,
  excluirLancamento,
  fluxoCaixa,
  listarClassificacoes,
  listarContas,
  listarContasBancarias,
  listarLancamentos,
  quitarConta,
  quitarContasLote,
  reabrirConta,
  resumoContas,
  resumoGeral,
} from "../controllers/gestaoContasController.js";
import * as whatsapp from "../controllers/gestaoWhatsappController.js";
import { ESCOPOS } from "../utils/gestaoContasRules.js";

// Gestão de Contas (separada do Financeiro de entradas das movimentações): ADMIN e FINANCEIRO
// ou quem tiver a permissão "gestaoContas".
const router = express.Router();
router.use(autenticar, autorizarPermissao("gestaoContas", "ADMIN", "FINANCEIRO"));

// ?escopo=EMPRESA (aba Manda Bola, padrão) ou ?escopo=PARTICULAR. Tudo que o controller
// lê ou grava fica preso a esse lado.
router.use((req, res, next) => {
  const escopo = req.query.escopo ? String(req.query.escopo).toUpperCase() : "EMPRESA";
  if (!ESCOPOS.includes(escopo)) return res.status(400).json({ error: "Escopo do financeiro inválido (EMPRESA ou PARTICULAR)." });
  req.escopo = escopo;
  next();
});

router.get("/resumo", resumoGeral);
router.get("/fluxo-caixa", fluxoCaixa);
router.get("/classificacoes", listarClassificacoes);

router.get("/contas", listarContas);
router.get("/contas/resumo", resumoContas);
router.get("/contas/alertas", alertasContas);
router.post("/contas", criarContas);
router.post("/contas/quitar-lote", quitarContasLote);
router.put("/contas/:id", atualizarConta);
router.post("/contas/:id/quitar", quitarConta);
router.post("/contas/:id/reabrir", reabrirConta);
router.post("/contas/:id/cancelar", cancelarConta);
router.delete("/contas/:id", excluirConta);

router.get("/bancos", listarContasBancarias);
router.post("/bancos", criarContaBancaria);
router.put("/bancos/:id", atualizarContaBancaria);
router.delete("/bancos/:id", arquivarContaBancaria);

// WhatsApp (avisos de vencimento). Conectar/desconectar o número e mexer na Evolution API: só ADMIN.
const soAdmin = autorizarRole("ADMIN");
router.get("/whatsapp", whatsapp.status);
router.get("/whatsapp/previa", whatsapp.previa);
router.put("/whatsapp/config", soAdmin, whatsapp.salvarConfig);
router.post("/whatsapp/conectar", soAdmin, whatsapp.conectar);
router.post("/whatsapp/desconectar", soAdmin, whatsapp.desconectar);
router.post("/whatsapp/teste", whatsapp.teste);
router.post("/whatsapp/enviar-agora", whatsapp.enviarAgora);
router.post("/whatsapp/destinatarios", whatsapp.criarDestinatario);
router.put("/whatsapp/destinatarios/:id", whatsapp.atualizarDestinatario);
router.delete("/whatsapp/destinatarios/:id", whatsapp.excluirDestinatario);

router.get("/lancamentos", listarLancamentos);
router.post("/lancamentos", criarLancamento);
router.put("/lancamentos/:id", atualizarLancamento);
router.delete("/lancamentos/:id", excluirLancamento);

export default router;
