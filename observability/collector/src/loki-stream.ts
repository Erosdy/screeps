/** Un flux de l'API push de Loki : des labels et des lignes `[horodatage en ns, ligne]`. */
export interface LokiStream {
  readonly stream: Readonly<Record<string, string>>;
  readonly values: (readonly [string, string])[];
}
