export interface ClassicalRuntime {
  run(algorithm: string, data: unknown): Promise<unknown>;
  verify(proof: Proof): boolean;
}

interface Proof {
  algorithm: string;
  data: unknown;
  signature: string;
}