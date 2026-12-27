import type { ChildProcess, ForkOptions } from "node:child_process";
import childProcess from "node:child_process";
import net from "node:net";

// Corrige screeps-server-mockup, qui n'est plus maintenu, sans toucher à son code.
// Préchargé dans chaque processus par NODE_OPTIONS (voir Dockerfile).

// Le moteur et le stockage s'échangent de petits messages TCP, que l'algorithme de Nagle retarde
// d'environ 40 ms : sans `noDelay`, 3 ticks par seconde au lieu d'une centaine.
const createConnection = net.connect.bind(net) as (...args: unknown[]) => net.Socket;
const connectWithoutDelay = (...args: unknown[]): net.Socket => createConnection(...args).setNoDelay(true);

const createServer = net.createServer.bind(net);
const createServerWithoutDelay = (onConnection: (socket: net.Socket) => void): net.Server =>
  createServer({ noDelay: true }, onConnection);

// Le mockup lance ses processus sans leur passer l'environnement : ils perdraient NODE_OPTIONS et STORAGE_HOST.
const fork = childProcess.fork.bind(childProcess);
const forkWithEnv = (modulePath: string, options: ForkOptions): ChildProcess =>
  fork(modulePath, { ...options, env: { ...process.env, ...options.env } });

Object.assign(net, { connect: connectWithoutDelay, createServer: createServerWithoutDelay });
Object.assign(childProcess, { fork: forkWithEnv });
