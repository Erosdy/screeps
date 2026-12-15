/** Une valeur d'une métrique Prometheus, avec ses labels. */
export interface PrometheusSample {
  readonly labels: Readonly<Record<string, string>>;
  readonly value: number;
}
