import { useLocale } from "../lib/i18n";

/**
 * Ilustração do bot de pedidos: a mensagem no Telegram, a resposta do bot e o cupom impresso.
 * O texto do cupom segue o formato real do bot-service (format_order_text). Pedido de exemplo, não é dado real.
 */
export function BotChat() {
  const { locale } = useLocale();
  const pt = locale === "pt";
  return (
    <figure className="botchat" aria-label={pt ? "Ilustração: pedido enviado no Telegram e o cupom impresso pelo bot" : "Illustration: an order sent on Telegram and the receipt the bot prints"}>
      <div className="botchat-phone" aria-hidden="true">
        <div className="botchat-head">
          <span className="botchat-avatar">B</span>
          <span>
            <b>{pt ? "Bot de pedidos" : "Order bot"}</b>
            <small>bot</small>
          </span>
        </div>
        <div className="botchat-msgs">
          <p className="botchat-msg out">
            cliente Ana quer 2 coxinhas, 1 pastel de queijo, 1 guaraná (obs sem gelo)
            <time>14:32</time>
          </p>
          <p className="botchat-msg in">
            Pedido recebido e enviado para impressão ✅<time>14:32</time>
          </p>
        </div>
      </div>
      <pre className="botchat-receipt" aria-hidden="true">{`==============================
     NOVO PEDIDO RECEBIDO
==============================
Data/hora: 12/05/2026 14:32
Cliente: Ana
------------------------------
- 2 coxinhas
- 1 pastel de queijo
- 1 guaraná
------------------------------
`}<b>Obs: sem gelo</b>{`
Obrigado!
==============================`}</pre>
      <figcaption className="botchat-note">{pt ? "Exemplo ilustrativo no formato real do cupom." : "Illustrative example in the receipt's real format."}</figcaption>
    </figure>
  );
}
