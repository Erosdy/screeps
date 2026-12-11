import type { LogSink } from "./log-sink";

export class ConsoleLogSink implements LogSink {
  write(line: string): void {
    console.log(line);
  }
}
