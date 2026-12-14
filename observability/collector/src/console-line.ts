/** Origine d'une ligne de console : `log` (console.log du bot), `result` (retour d'une commande tapée), `error` (exception non rattrapée). */
export type ConsoleSource = "log" | "result" | "error";

/** Une ligne reçue du flux console. */
export interface ConsoleLine {
  readonly source: ConsoleSource;
  readonly text: string;
}
