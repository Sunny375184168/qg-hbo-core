export interface QuantumGate {
  type: string;
  target: number;
  control?: number;
}

export interface ErrorHandler {
  type: string;
  handler: (error: unknown) => unknown;
}

export interface BenchmarkOptions {
  iterations: number;
  qubitRange: [number, number];
}

export interface BenchmarkResult {
  averageTime: number;
  maxMemory: number;
}

export interface QuantumRuntime {
  execute(circuit: QuantumCircuit): Promise<QuantumResult>;
  benchmark?(opts: BenchmarkOptions): Promise<BenchmarkResult>;
}

export interface QuantumCircuit {
  gates: QuantumGate[];
  qubits: number;
  errorHandlers?: ErrorHandler[];
}

export interface QuantumResult {
  state: number[];
  fidelity: number;
  errorHandled?: boolean;
  metrics: {
    gateCount: number;
    depth: number;
  };
}