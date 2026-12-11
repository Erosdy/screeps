/** Une sortie de logs : reçoit des lignes déjà formatées. */
export interface LogSink {
  write(line: string): void;
}
