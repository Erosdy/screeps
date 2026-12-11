/** Source du CPU consommé depuis le début du tick, en millisecondes CPU. */
export interface CpuClock {
  used(): number;
}
